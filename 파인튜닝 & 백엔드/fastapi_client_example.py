"""
FastAPI 서버에 요청하는 Python 클라이언트 예시
JavaScript/TypeScript의 fetch 코드를 Python requests로 변환
"""

import requests
from typing import List, Dict, Optional

# =======================================
# FastAPI 서버 설정
# =======================================
BACKEND_BASE_URL = "http://192.168.0.99:8000"
BACKEND_CHAT_ENDPOINT = "/chat"

# 채팅 히스토리 저장 (대화 맥락 유지)
chat_history: List[Dict[str, str]] = []


def chat_with_backend(message: str) -> Optional[Dict[str, str]]:
    """
    FastAPI 서버에 채팅 요청을 보내는 함수
    
    Args:
        message: 사용자 메시지
        
    Returns:
        {
            "reply": "AI 응답",
            "user_emotion": "happy",
            "assistant_emotion": "happy"
        } 또는 None (실패 시)
    """
    api_url = f"{BACKEND_BASE_URL}{BACKEND_CHAT_ENDPOINT}"
    
    try:
        # POST 요청 보내기 (JavaScript fetch와 동일한 구조)
        response = requests.post(
            api_url,
            headers={
                "Content-Type": "application/json",
                "Accept": "application/json",
            },
            json={
                "message": message,
                "history": chat_history[-10:]  # 최근 10개 대화만 전송
            },
            timeout=30  # 타임아웃 설정 (선택사항)
        )
        
        # 응답 상태 확인
        if not response.ok:
            error_text = response.text
            raise Exception(f"백엔드 서버 오류 ({response.status_code}): {error_text}")
        
        # JSON 응답 파싱
        data = response.json()
        
        return {
            "reply": data.get("reply") or data.get("text") or "",
            "user_emotion": data.get("user_emotion") or "neutral",
            "assistant_emotion": data.get("assistant_emotion") or data.get("emotion") or "neutral"
        }
        
    except requests.exceptions.ConnectionError:
        print(f"⚠️ 백엔드 서버에 연결할 수 없습니다 ({api_url}). 서버가 실행 중인지 확인하세요.")
        return None
    except requests.exceptions.Timeout:
        print("⚠️ 요청 시간 초과")
        return None
    except Exception as e:
        print(f"❌ 통합 백엔드 API 호출 실패: {e}")
        return None


# =======================================
# 사용 예시
# =======================================
if __name__ == "__main__":
    # 사용자 메시지
    user_message = "안녕! 오늘 기분이 좋아"
    
    # 히스토리에 사용자 메시지 추가
    chat_history.append({"role": "user", "content": user_message})
    
    # FastAPI 서버에 요청
    result = chat_with_backend(user_message)
    
    if result:
        print(f"✅ AI 응답: {result['reply']}")
        print(f"👤 사용자 감정: {result['user_emotion']}")
        print(f"🤖 AI 감정: {result['assistant_emotion']}")
        
        # 히스토리에 AI 응답 추가
        chat_history.append({"role": "assistant", "content": result['reply']})
    else:
        print("❌ 요청 실패")


