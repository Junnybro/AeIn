"""
FastAPI 서버 예시 - 파인튜닝 모델을 사용한 감정 분석 API
이 파일은 예시이며, 실제 모델에 맞게 수정해야 합니다.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import uvicorn

# FastAPI 앱 생성
app = FastAPI(title="감정 분석 API", version="1.0.0")

# CORS 설정 (프론트엔드에서 접근 가능하도록)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 프로덕션에서는 특정 도메인만 허용하세요
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 요청 모델
class EmotionRequest(BaseModel):
    text: str

# 응답 모델
class EmotionResponse(BaseModel):
    emotion: str
    confidence: Optional[float] = None

# 채팅 요청 모델
class ChatRequest(BaseModel):
    message: str

# 채팅 응답 모델
class ChatResponse(BaseModel):
    reply: str

# 전역 변수로 모델 로드 (실제로는 여기에 파인튜닝된 모델을 로드)
# 예: model = load_your_finetuned_model()
model = None  # 실제 모델로 교체 필요

def load_model():
    """파인튜닝된 모델을 로드하는 함수"""
    global model
    # 여기에 실제 모델 로드 코드 작성
    # 예시:
    # from transformers import AutoModelForSequenceClassification, AutoTokenizer
    # model = AutoModelForSequenceClassification.from_pretrained("./fine_tuned_model")
    # tokenizer = AutoTokenizer.from_pretrained("./fine_tuned_model")
    print("모델 로드 함수 - 실제 모델 로드 코드로 교체하세요")
    return None

def predict_emotion(text: str) -> dict:
    """
    텍스트에서 감정을 예측하는 함수
    실제 모델에 맞게 수정 필요
    """
    # 실제 모델 추론 코드 작성
    # 예시:
    # inputs = tokenizer(text, return_tensors="pt", truncation=True, max_length=512)
    # outputs = model(**inputs)
    # predictions = torch.nn.functional.softmax(outputs.logits, dim=-1)
    # emotion_id = predictions.argmax().item()
    # confidence = predictions.max().item()
    # emotion_label = id_to_label[emotion_id]
    
    # 임시 더미 응답 (실제 모델로 교체 필요)
    emotions = ['happy', 'sad', 'shy', 'angry', 'love', 'neutral']
    # 간단한 키워드 기반 감정 분석 (실제 모델로 교체)
    text_lower = text.lower()
    if '행복' in text_lower or '기쁘' in text_lower or 'happy' in text_lower:
        return {"emotion": "happy", "confidence": 0.9}
    elif '슬프' in text_lower or 'sad' in text_lower:
        return {"emotion": "sad", "confidence": 0.9}
    elif '부끄' in text_lower or 'shy' in text_lower:
        return {"emotion": "shy", "confidence": 0.9}
    elif '화나' in text_lower or 'angry' in text_lower:
        return {"emotion": "angry", "confidence": 0.9}
    elif '사랑' in text_lower or 'love' in text_lower:
        return {"emotion": "love", "confidence": 0.9}
    else:
        return {"emotion": "neutral", "confidence": 0.5}

@app.on_event("startup")
async def startup_event():
    """서버 시작 시 모델 로드"""
    print("FastAPI 서버 시작 중...")
    load_model()
    print("모델 로드 완료 (실제 모델로 교체 필요)")

@app.get("/")
async def root():
    """루트 엔드포인트"""
    return {
        "message": "감정 분석 API",
        "endpoints": {
            "/api/emotion": "POST - 감정 분석",
            "/chat": "POST - 채팅 응답",
            "/docs": "API 문서",
            "/health": "서버 상태 확인"
        }
    }

@app.get("/health")
async def health_check():
    """서버 상태 확인"""
    return {"status": "healthy", "model_loaded": model is not None}

@app.post("/api/emotion", response_model=EmotionResponse)
async def analyze_emotion(request: EmotionRequest):
    """
    감정 분석 API 엔드포인트
    
    요청:
    {
        "text": "오늘 정말 기분이 좋아!"
    }
    
    응답:
    {
        "emotion": "happy",
        "confidence": 0.95
    }
    """
    try:
        if not request.text or not request.text.strip():
            raise HTTPException(status_code=400, detail="텍스트가 비어있습니다.")
        
        # 감정 예측
        result = predict_emotion(request.text.strip())
        
        return EmotionResponse(
            emotion=result["emotion"],
            confidence=result.get("confidence")
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"감정 분석 중 오류 발생: {str(e)}")

@app.post("/chat", response_model=ChatResponse)
async def chat_response(request: ChatRequest):
    """
    채팅 응답 생성 API
    파인튜닝된 LLM 모델을 사용하여 채팅 응답 생성
    
    요청:
    {
        "message": "안녕하세요"
    }
    
    응답:
    {
        "reply": "안녕하세요! 무엇을 도와드릴까요?"
    }
    """
    try:
        if not request.message or not request.message.strip():
            raise HTTPException(status_code=400, detail="메시지가 비어있습니다.")
        
        user_message = request.message.strip()
        
        # 실제 LLM 모델로 응답 생성 (예시)
        # response = generate_chat_response(user_message)
        
        # 임시 응답 (실제 모델로 교체 필요)
        reply_text = f"안녕하세요! '{user_message}'에 대한 답변입니다. (실제 모델로 교체 필요)"
        
        return ChatResponse(reply=reply_text)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"채팅 응답 생성 중 오류 발생: {str(e)}")

if __name__ == "__main__":
    # 서버 실행
    # uvicorn fastapi_server:app --reload --host 0.0.0.0 --port 8000
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)



