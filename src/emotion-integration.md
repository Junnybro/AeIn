# 감정 추출 모델과 Live2D 통합 가이드

## 현재 구조

### 1. 감정 추출 흐름
```
사용자 메시지/AI 응답 
  ↓
analyzeEmotionWithHyperClova() 또는 parseEmotionFromChat()
  ↓
감정 태그 (happy, sad, shy, angry, love)
  ↓
emotionMap 매핑
  ↓
Live2D Expression 파일 (F01, F02, F03, F04, F05)
  ↓
playExpression() → 캐릭터 표정 변경
```

### 2. 현재 감정 매핑
```typescript
const emotionMap: { [key: string]: string } = {
  'happy': 'F01',  // 웃는 표정
  'sad': 'F02',    // 슬픈 표정
  'shy': 'F03',    // 부끄러운 표정
  'angry': 'F04',  // 화난 표정
  'love': 'F05'    // 사랑 표정
};
```

## LoRA 파인튜닝 모델 통합 방법

### 방법 1: API 엔드포인트로 통합
```typescript
// 새로운 감정 분석 함수
async function analyzeEmotionWithLoRA(message: string): Promise<string | null> {
  try {
    const response = await fetch('YOUR_LORA_MODEL_API_ENDPOINT', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: message,
        task: 'emotion_classification'
      })
    });
    
    const data = await response.json();
    // LoRA 모델이 반환하는 감정 태그
    const emotion = data.emotion?.toLowerCase(); // happy, sad, shy, angry, love 등
    
    return emotion;
  } catch (error) {
    console.error("LoRA 모델 API 호출 실패:", error);
    return null;
  }
}
```

### 방법 2: 직접 모델 로드 (ONNX.js 사용)
```typescript
import * as ort from 'onnxruntime-web';

let emotionModel: ort.InferenceSession | null = null;

async function loadEmotionModel() {
  emotionModel = await ort.InferenceSession.create('/models/emotion_lora.onnx');
}

async function analyzeEmotionWithLoRA(message: string): Promise<string | null> {
  if (!emotionModel) {
    await loadEmotionModel();
  }
  
  // 텍스트를 토큰화하고 임베딩으로 변환
  const tokens = tokenize(message);
  const embeddings = await getEmbeddings(tokens);
  
  // LoRA 모델로 감정 예측
  const results = await emotionModel.run({
    input: embeddings
  });
  
  // 결과에서 감정 추출
  const emotion = getEmotionFromResults(results);
  return emotion;
}
```

## 감정과 모션 매핑 확장

### 현재: 표정만 변경
- `playExpression()`: 얼굴 표정만 변경

### 확장: 감정에 따른 모션 재생
```typescript
// 감정별 모션 그룹 매핑
const emotionMotionMap: { [key: string]: string[] } = {
  'happy': ['Idle', 'TapBody'],      // 행복할 때: 기본 모션 + 몸 클릭 모션
  'sad': ['Idle'],                   // 슬플 때: 기본 모션만
  'shy': ['TapBody'],                // 부끄러울 때: 몸 클릭 모션
  'angry': ['TapBody'],              // 화날 때: 몸 클릭 모션
  'love': ['Idle', 'TapBody']        // 사랑할 때: 기본 모션 + 몸 클릭 모션
};

async function playEmotionMotion(emotion: string) {
  const motionGroups = emotionMotionMap[emotion] || ['Idle'];
  const randomGroup = motionGroups[Math.floor(Math.random() * motionGroups.length)];
  
  // 표정과 함께 모션 재생
  await playRandomMotion(randomGroup);
}
```

## 통합 예시 코드

```typescript
async function handleChatMessageWithLoRA(message: string) {
  // 1. LoRA 모델로 감정 추출
  const emotion = await analyzeEmotionWithLoRA(message);
  
  if (emotion) {
    // 2. 감정에 맞는 표정 적용
    const expressionName = emotionMap[emotion];
    if (expressionName) {
      await playExpression(expressionName);
    }
    
    // 3. 감정에 맞는 모션 재생 (선택적)
    await playEmotionMotion(emotion);
  }
  
  // 4. AI 응답 생성
  const aiResponse = await generateChatResponse(message);
  
  // 5. AI 응답의 감정도 추출하여 표정 변경
  const aiEmotion = await analyzeEmotionWithLoRA(aiResponse);
  if (aiEmotion) {
    const aiExpressionName = emotionMap[aiEmotion];
    if (aiExpressionName) {
      setTimeout(() => {
        playExpression(aiExpressionName);
      }, 300);
    }
  }
}
```

## 감정 강도(Intensity) 추가

LoRA 모델이 감정 강도도 반환한다면:

```typescript
interface EmotionResult {
  emotion: string;      // happy, sad, shy, angry, love
  intensity: number;   // 0.0 ~ 1.0
  confidence: number;  // 0.0 ~ 1.0
}

async function analyzeEmotionWithLoRA(message: string): Promise<EmotionResult | null> {
  // LoRA 모델 호출
  const response = await fetch('YOUR_API', {
    method: 'POST',
    body: JSON.stringify({ text: message })
  });
  
  const data = await response.json();
  return {
    emotion: data.emotion,
    intensity: data.intensity || 0.5,
    confidence: data.confidence || 0.8
  };
}

// 강도에 따라 표현식 파라미터 조정
async function playExpressionWithIntensity(emotion: string, intensity: number) {
  const expressionName = emotionMap[emotion];
  if (!expressionName) return;
  
  // 기본 표현식 재생
  await playExpression(expressionName);
  
  // 강도에 따라 추가 파라미터 조정
  if (model) {
    // 예: 강도가 높을수록 더 강한 표정
    const intensityMultiplier = intensity;
    
    // 감정별 파라미터 조정
    switch (emotion) {
      case 'happy':
        // 입을 더 크게 벌림
        model.setParameterValueById('ParamMouthOpenY', intensityMultiplier * 0.5);
        break;
      case 'sad':
        // 눈썹을 더 내림
        model.setParameterValueById('ParamBrowLY', -intensityMultiplier);
        model.setParameterValueById('ParamBrowRY', -intensityMultiplier);
        break;
      // ... 다른 감정들
    }
  }
}
```

## 결론

**네, LoRA 파인튜닝 모델로 감정을 추출하여 얼굴 표정과 모션을 일치시킬 수 있습니다!**

1. **표정 매핑**: 감정 → Expression 파일 (F01~F05)
2. **모션 매핑**: 감정 → Motion 그룹 (Idle, TapBody 등)
3. **강도 조정**: 감정 강도에 따라 파라미터 세밀 조정 가능

현재 코드 구조가 이미 감정 추출과 표정 매핑을 지원하므로, LoRA 모델의 API 엔드포인트만 연결하면 바로 사용할 수 있습니다.





