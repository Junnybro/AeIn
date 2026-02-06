"""
통합 백엔드 서버
- LLM으로 사용자 응답 생성
- BERT로 감정 추출
- FastAPI로 API 제공
"""

import re
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response, JSONResponse
from pydantic import BaseModel
from typing import List, Optional, Dict
from starlette.middleware.base import BaseHTTPMiddleware

import torch
from transformers import (
    AutoTokenizer,
    AutoModelForSequenceClassification,
    AutoModelForCausalLM
)

# =======================================
# 1. 모델 경로 설정
# =======================================
BERT_MODEL_DIR = "./models/korean-emotion-kluebert-v2-5class"
LLM_MODEL_DIR = "./clovaseed_sft"

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

# 감정 세트 (5개 고정)
EMOTION_LABELS = ["happy", "sad", "angry", "shy", "love"]
VALID_ASSISTANT_EMOTIONS = EMOTION_LABELS[:]  # LLM도 동일 5개 감정만 사용

# 전역 변수
bert_tokenizer = None
bert_model = None
llm_tokenizer = None
llm_model = None

# =======================================
# 2. 모델 로드 함수
# =======================================
def load_models():
    """서버 시작 시 모델 로드"""
    global bert_tokenizer, bert_model, llm_tokenizer, llm_model
    
    print("🔥 Loading BERT emotion classifier...")
    try:
        bert_tokenizer = AutoTokenizer.from_pretrained(BERT_MODEL_DIR)
        bert_model = AutoModelForSequenceClassification.from_pretrained(BERT_MODEL_DIR).to(DEVICE)
        bert_model.eval()
        print("✅ BERT 모델 로드 완료")
    except Exception as e:
        print(f"⚠️ BERT 모델 로드 실패: {e}")
        print("⚠️ BERT 모델 경로를 확인하세요: {BERT_MODEL_DIR}")
    
    print("🔥 Loading LLM (ClovaSeed SFT)...")
    try:
        llm_tokenizer = AutoTokenizer.from_pretrained(LLM_MODEL_DIR, trust_remote_code=True)
        llm_model = AutoModelForCausalLM.from_pretrained(LLM_MODEL_DIR, trust_remote_code=True).to(DEVICE)
        llm_model.eval()
        print("✅ LLM 모델 로드 완료")
    except Exception as e:
        print(f"⚠️ LLM 모델 로드 실패: {e}")
        print("⚠️ LLM 모델 경로를 확인하세요: {LLM_MODEL_DIR}")

# =======================================
# 3. API Request/Response Schema
# =======================================
class ChatRequest(BaseModel):
    message: str
    history: Optional[List[Dict[str, str]]] = None   # [{role:"user"/"assistant", content:"..."}]


class ChatResponse(BaseModel):
    reply: str
    user_emotion: str
    assistant_emotion: str


class EmotionRequest(BaseModel):
    text: str


class EmotionResponse(BaseModel):
    emotion: str
    confidence: Optional[float] = None


# =======================================
# 4. FastAPI 앱 생성
# =======================================
app = FastAPI(title="Haru AI Backend", version="1.0.0")

# CORS 미들웨어 (가장 먼저 추가) - OPTIONS 요청을 먼저 처리
class CORSHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # OPTIONS 요청 (preflight)을 먼저 처리
        if request.method == "OPTIONS":
            response = Response()
            response.headers["Access-Control-Allow-Origin"] = "*"
            response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
            response.headers["Access-Control-Allow-Headers"] = "*"
            response.headers["Access-Control-Expose-Headers"] = "*"
            response.headers["Access-Control-Max-Age"] = "3600"
            return response
        
        # 일반 요청 처리
        response = await call_next(request)
        # 모든 응답에 CORS 헤더 강제 추가
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
        response.headers["Access-Control-Allow-Headers"] = "*"
        response.headers["Access-Control-Expose-Headers"] = "*"
        response.headers["Access-Control-Max-Age"] = "3600"
        return response

app.add_middleware(CORSHeadersMiddleware)

# FastAPI CORS 미들웨어도 추가 (이중 보호)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=3600,
)


# =======================================
# 5. BERT: 사용자 감정 분석
# =======================================
def classify_user_emotion(text: str) -> str:
    """BERT 모델로 사용자 메시지의 감정 분석"""
    if bert_tokenizer is None or bert_model is None:
        raise HTTPException(status_code=503, detail="BERT 모델이 로드되지 않았습니다.")
    
    enc = bert_tokenizer(
        text,
        return_tensors="pt",
        truncation=True,
        padding="max_length",
        max_length=64
    ).to(DEVICE)

    with torch.no_grad():
        logits = bert_model(**enc).logits
        pred_id = int(torch.argmax(logits, dim=-1).item())
        confidence = float(torch.softmax(logits, dim=-1).max().item())

    emotion = EMOTION_LABELS[pred_id]
    print(f"📊 사용자 감정 분석: {emotion} (confidence: {confidence:.3f})")
    return emotion


# =======================================
# 6. LLM 프롬프트 생성
# =======================================
def build_llm_prompt(user_msg: str, user_emotion: str, history):
    """LLM 프롬프트 생성"""
    # 사용자 감정에 따른 AI 감정 매핑
    emotion_response_map = {
        "happy": "happy",  # 사용자가 행복하면 AI도 행복하게
        "sad": "sad",      # 사용자가 슬프면 AI도 슬프게 (공감)
        "angry": "sad",    # 사용자가 화나면 AI는 슬프게 (위로)
        "shy": "shy",      # 사용자가 부끄러우면 AI도 부끄럽게
        "love": "love"     # 사용자가 사랑을 표현하면 AI도 사랑으로
    }
    
    # 사용자 감정에 맞는 AI 감정 결정 (기본값: neutral)
    suggested_ai_emotion = emotion_response_map.get(user_emotion, "neutral")
    
    instruction = (
        "너는 사용자의 연인처럼 행동하고, 따뜻하고 교감하려는 말투로 답장해야 해. "
        "**절대 필수**: 반드시 답변의 맨 처음에 <emotion=감정> 태그를 포함해야 해. "
        "사용 가능한 감정은 반드시 다음 중 하나만 사용: happy, sad, shy, angry, love "
        f"**현재 사용자의 감정은 {user_emotion}이야. "
        f"이에 맞춰 너의 감정은 반드시 {suggested_ai_emotion}로 설정해. "
        f"**형식 예시**: <emotion={suggested_ai_emotion}>[여기에 답변 내용 작성] "
        "**중요 규칙**: "
        "- 감정 태그는 반드시 답변의 맨 처음에 위치해야 해 "
        "- 감정 태그와 답변 내용 사이에 공백이나 줄바꿈 없이 바로 이어서 작성해 "
        "- 감정 태그 없이 답변하면 절대 안 돼! "
        "- 감정 태그는 정확히 <emotion=감정> 형식으로 작성해야 해 "
        f"- 현재 상황에서는 반드시 <emotion={suggested_ai_emotion}> 태그를 사용해야 해"
    )

    history_text = ""
    if history:
        for h in history:
            if h["role"] == "user":
                history_text += f"사용자: {h['content']}\n"
            else:
                history_text += f"애인: {h['content']}\n"

    prompt = (
        f"[INST] {instruction}\n"
        f"{history_text}"
        f"사용자: {user_msg} [/INST]"
    )
    return prompt


# =======================================
# 7. assistant emotion 파싱
# =======================================
emotion_pattern = re.compile(r"<emotion=(.*?)>")

def parse_emotion_and_reply(output_text: str):
    """LLM 출력에서 감정 태그와 답변 텍스트 분리 (강화된 파싱)"""
    # [/INST] 이후만 assistant 답변
    if "[/INST]" in output_text:
        output_text = output_text.split("[/INST]", 1)[1].strip()

    # 여러 패턴으로 감정 태그 찾기 (대소문자 구분 없이)
    patterns = [
        r"<emotion\s*=\s*(\w+)>",  # <emotion=happy>
        r"\(emotion\s*=\s*(\w+)\)",  # (emotion=happy)
        r"emotion\s*[:=]\s*(\w+)",   # emotion: happy 또는 emotion=happy
    ]
    
    emo = "neutral"
    reply_text = output_text.strip()
    
    for pattern in patterns:
        match = re.search(pattern, output_text, re.IGNORECASE)
        if match:
            emo = match.group(1).strip().lower()  # 소문자로 정규화
            reply_text = output_text[match.end():].strip()
            print(f"✅ 감정 태그 발견: {match.group(0)} -> {emo}")
            break
    
    if emo == "neutral":
        print(f"⚠️ 감정 태그를 찾을 수 없습니다. 원본 텍스트: {output_text[:200]}...")
        # 감정 태그가 없어도 텍스트에서 감정 키워드 찾기 시도
        emotion_keywords = {
            "happy": ["행복", "기쁘", "happy", "웃", "즐거"],
            "sad": ["슬프", "sad", "우울", "눈물"],
            "angry": ["화나", "angry", "짜증", "분노"],
            "shy": ["부끄", "shy", "수줍"],
            "love": ["사랑", "love", "좋아"]
        }
        output_lower = output_text.lower()
        for emotion, keywords in emotion_keywords.items():
            for keyword in keywords:
                if keyword in output_lower:
                    emo = emotion
                    print(f"💡 키워드 기반 감정 감지: {emotion} (키워드: {keyword})")
                    break
            if emo != "neutral":
                break

    return emo, reply_text


# =======================================
# 8. LLM 생성 호출
# =======================================
def call_llm(user_msg: str, user_emotion: str, history):
    """LLM으로 답변 생성 및 감정 추출"""
    if llm_tokenizer is None or llm_model is None:
        raise HTTPException(status_code=503, detail="LLM 모델이 로드되지 않았습니다.")
    
    prompt = build_llm_prompt(user_msg, user_emotion, history)
    inputs = llm_tokenizer(prompt, return_tensors="pt").to(DEVICE)

    with torch.no_grad():
        output = llm_model.generate(
            **inputs,
            max_new_tokens=100,
            temperature=0.8,
            top_p=0.9,
        )

    decoded = llm_tokenizer.decode(output[0], skip_special_tokens=True)
    assistant_emotion, reply_text = parse_emotion_and_reply(decoded)

    # 5개 감정 외의 값이면 neutral 처리
    if assistant_emotion not in VALID_ASSISTANT_EMOTIONS:
        print(f"⚠️ 잘못된 감정 감지: '{assistant_emotion}' -> neutral로 변경")
        assistant_emotion = "neutral"
    
    # 감정 태그가 없으면 사용자 감정에 따라 기본 감정 설정
    if assistant_emotion == "neutral" or assistant_emotion not in VALID_ASSISTANT_EMOTIONS:
        # 사용자 감정에 따른 AI 감정 매핑 (공감/위로)
        emotion_mapping = {
            "happy": "happy",   # 사용자가 행복하면 AI도 행복하게
            "love": "love",     # 사용자가 사랑을 표현하면 AI도 사랑으로
            "sad": "sad",       # 사용자가 슬프면 AI도 슬프게 (공감)
            "angry": "sad",     # 사용자가 화나면 AI는 슬프게 (위로)
            "shy": "shy"        # 사용자가 부끄러우면 AI도 부끄럽게
        }
        default_emotion = emotion_mapping.get(user_emotion, "neutral")
        print(f"💡 감정 태그 없음 또는 잘못됨. 사용자 감정({user_emotion}) 기반으로 {default_emotion} 적용")
        assistant_emotion = default_emotion
    
    # 최종 검증: 감정이 유효한지 확인
    if assistant_emotion not in VALID_ASSISTANT_EMOTIONS:
        print(f"❌ 최종 검증 실패: '{assistant_emotion}'는 유효하지 않은 감정입니다. 'neutral'로 대체합니다.")
        assistant_emotion = "neutral"

    print(f"🤖 LLM 답변 생성 완료: {reply_text[:50]}...")
    print(f"😊 Assistant 감정: {assistant_emotion}")
    print(f"📝 원본 디코딩: {decoded[:200]}...")
    
    return reply_text, assistant_emotion


# =======================================
# 9. API 엔드포인트
# =======================================
@app.on_event("startup")
async def startup_event():
    """서버 시작 시 모델 로드"""
    print("🚀 서버 시작 중...")
    load_models()
    print("✅ 서버 준비 완료!")


@app.options("/{full_path:path}")
async def options_handler(full_path: str, request: Request):
    """OPTIONS 요청 처리 (CORS preflight) - ngrok 호환성"""
    # 요청 헤더 확인
    origin = request.headers.get("origin", "*")
    requested_method = request.headers.get("access-control-request-method", "POST")
    requested_headers = request.headers.get("access-control-request-headers", "*")
    
    return Response(
        status_code=200,
        headers={
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": requested_headers if requested_headers else "*",
            "Access-Control-Expose-Headers": "*",
            "Access-Control-Max-Age": "3600",
            "Content-Length": "0",
        }
    )

@app.get("/")
async def root():
    """루트 엔드포인트"""
    return {
        "message": "Haru AI Backend Server",
        "endpoints": {
            "/chat": "POST - 통합 채팅 (LLM + BERT)",
            "/generate": "POST - 통합 채팅 (LLM + BERT) - 별칭",
            "/api/emotion": "POST - 감정 분석만 (BERT)",
            "/health": "GET - 서버 상태 확인"
        },
        "models_loaded": {
            "bert": bert_model is not None,
            "llm": llm_model is not None
        }
    }


@app.get("/health")
async def health_check():
    """서버 상태 확인"""
    return {
        "status": "healthy",
        "models_loaded": {
            "bert": bert_model is not None,
            "llm": llm_model is not None
        },
        "device": DEVICE
    }


@app.post("/chat", response_model=ChatResponse)
@app.post("/generate", response_model=ChatResponse)  # /generate 엔드포인트 추가 (별칭)
async def chat(req: ChatRequest, request: Request):
    """
    통합 채팅 API
    - BERT로 사용자 감정 분석
    - LLM으로 답변 생성 + assistant 감정 추출
    """
    try:
        # 1) BERT로 사용자 감정 분석
        user_emotion = classify_user_emotion(req.message)

        # 2) LLM으로 답변 + assistant emotion 생성
        reply_text, assistant_emotion = call_llm(
            req.message,
            user_emotion,
            req.history
        )

        # 3) 최종 응답 반환 (CORS 헤더 포함)
        response_data = ChatResponse(
            reply=reply_text,
            user_emotion=user_emotion,
            assistant_emotion=assistant_emotion
        )
        response = JSONResponse(content=response_data.dict())
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Methods"] = "POST, OPTIONS"
        response.headers["Access-Control-Allow-Headers"] = "*"
        return response
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"채팅 처리 중 오류 발생: {str(e)}")


@app.post("/api/emotion", response_model=EmotionResponse)
async def analyze_emotion(req: EmotionRequest, request: Request):
    """
    감정 분석만 수행하는 API (BERT)
    """
    try:
        if not req.text or not req.text.strip():
            raise HTTPException(status_code=400, detail="텍스트가 비어있습니다.")
        
        emotion = classify_user_emotion(req.text.strip())
        
        # CORS 헤더 포함 응답
        response_data = EmotionResponse(
            emotion=emotion,
            confidence=None  # 필요시 confidence 추가 가능
        )
        response = JSONResponse(content=response_data.dict())
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Methods"] = "POST, OPTIONS"
        response.headers["Access-Control-Allow-Headers"] = "*"
        return response
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"감정 분석 중 오류 발생: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="192.168.0.89", port=8000, reload=True)


