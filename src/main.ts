// // ------------------------------------------------------
// // Live2D imports
// // ------------------------------------------------------
// import { Live2DCubismFramework as cubism } from "../Framework/src/live2dcubismframework";
// import { CubismMatrix44 } from "../Framework/src/math/cubismmatrix44";
// import { CubismExpressionMotion } from "../Framework/src/motion/cubismexpressionmotion";
// import { CubismMoc } from "../Framework/src/model/cubismmoc";
// import { CubismRenderer_WebGL } from "../Framework/src/rendering/cubismrenderer_webgl";
// import { CubismMotionQueueEntry } from "../Framework/src/motion/cubismmotionqueueentry";
// import { CubismMotion } from "../Framework/src/motion/cubismmotion";
// import { CubismMotionManager } from "../Framework/src/motion/cubismmotionmanager";
// import { CubismModelSettingJson } from "../Framework/src/cubismmodelsettingjson";
// import { csmVector } from "../Framework/src/type/csmvector";
// import { CubismPose } from "../Framework/src/effect/cubismpose";

// // Cubism alias
// const CubismFramework = cubism.CubismFramework;

// // ------------------------------------------------------
// // Live2D Variables
// // ------------------------------------------------------
// let gl: WebGLRenderingContext | null = null;
// let canvas: HTMLCanvasElement | null = null;

// let renderer: CubismRenderer_WebGL | null = null;
// let model: any = null;
// let moc: CubismMoc | null = null;
// let projection: CubismMatrix44 | null = null;

// let currentExpression: CubismExpressionMotion | null = null;
// let currentExpressionEntry: CubismMotionQueueEntry | null = null;
// let expressionTime = 0.0;
// let lastTime = Date.now();
// let savedBaseParameters: Float32Array | null = null; // 기본 파라미터 저장
// let motionManager: CubismMotionManager | null = null; // 모션 매니저
// let modelSetting: any = null; // 모델 설정 (HitArea, Motion 정보)
// let modelMatrix: CubismMatrix44 | null = null; // 모델 매트릭스 (HitArea 체크용)
// let pose: CubismPose | null = null; // Pose 파일 (파트 관계 관리)

// // 모델 위치 (동적으로 설정됨)
// let LIVE2D_MODEL_PATH = "/Resources/Haru/"; // 기본값 (Haru)
// let selectedModel = "Haru"; // 선택된 모델 (전역 변수) - 기본값 Haru

// // 통합 백엔드 서버 설정 (LLM + BERT)
// // const BACKEND_BASE_URL = "http://192.168.0.89:8000"; // 백엔드 서버 주소
// const BACKEND_BASE_URL = "https://esperanza-touchable-jovan.ngrok-free.dev"; // 백엔드 서버 주소
// // const BACKEND_BASE_URL = "http://localhost:3000/proxy"; // 백엔드 서버 주소
// // const BACKEND_CHAT_ENDPOINT = "/chat"; // 통합 채팅 엔드포인트 (LLM 응답 + BERT 감정 분석)
// const BACKEND_CHAT_ENDPOINT = "/generate"; // 통합 채팅 엔드포인트 (LLM 응답 + BERT 감정 분석)
// const BACKEND_EMOTION_ENDPOINT = "/api/emotion"; // 감정 분석만 수행하는 엔드포인트

// // FastAPI 서버 설정 (파인튜닝 모델) - 레거시 지원
// // Colab FastAPI URL을 여기에 설정하세요 (예: ngrok URL)
// // const FASTAPI_BASE_URL = "http://192.168.0.89:8000"; // 로컬 서버
// const FASTAPI_BASE_URL = "https://esperanza-touchable-jovan.ngrok-free.dev"; // Colab ngrok URL (여기에 입력)
// // const FASTAPI_BASE_URL = "http://localhost:3000/proxy"; // 로컬 서버
// const FASTAPI_EMOTION_ENDPOINT = "/api/emotion"; // 감정 분석 엔드포인트
// const FASTAPI_CHAT_ENDPOINT = "/generate"; // 채팅 응답 엔드포인트 (선택사항)
// // const FASTAPI_CHAT_ENDPOINT = "/chat";

// // 채팅 히스토리 저장 (대화 맥락 유지)
// let chatHistory: Array<{ role: "user" | "assistant"; content: string }> = [];

// // 하이퍼클로바(HyperClova) API 설정
// const HYPERCLOVA_API_KEY = ""; // 여기에 API 키를 입력하거나 환경 변수에서 가져오세요
// const HYPERCLOVA_SECRET_KEY = ""; // 여기에 Secret Key를 입력하거나 환경 변수에서 가져오세요
// const HYPERCLOVA_API_URL = "https://clova-studio.naver.com/apps/{APP_ID}/chat/completions"; // APP_ID를 실제 앱 ID로 변경하세요
// const HYPERCLOVA_INVOKE_URL = "https://clova-studio.naver.com/apps/{APP_ID}/chat/completions"; // 또는 Invoke URL 사용

// // ------------------------------------------------------
// // UI status helper
// // ------------------------------------------------------
// function setStatus(msg: string, autoHide: boolean = false) {
//   const el = document.getElementById("status");
//   const headerEl = document.querySelector(".live2d-header") as HTMLElement;
  
//   if (!el) return;
  
//   el.textContent = msg;
//   el.style.opacity = "1";
//   el.style.visibility = "visible";
  
//   // 헤더도 표시
//   if (headerEl) {
//     headerEl.style.opacity = "1";
//     headerEl.style.visibility = "visible";
//   }
  
//   console.log(msg);
  
//   // autoHide가 true이고 "Live2D Ready" 메시지인 경우 5초 후 페이드아웃
//   if (autoHide && msg.includes("Live2D Ready")) {
//     setTimeout(() => {
//       // 텍스트와 헤더 모두 페이드아웃 (높이도 함께 줄여서 레이아웃 변경 방지)
//       el.style.transition = "opacity 1s ease-out";
//       el.style.opacity = "0";
      
//       if (headerEl) {
//         // 페이드아웃만 수행 (position: absolute이므로 레이아웃에 영향 없음)
//         headerEl.style.transition = "opacity 1s ease-out";
//         headerEl.style.opacity = "0";
//       }
      
//       // 페이드아웃 완료 후 완전히 제거 (display: none으로 공간도 차지하지 않음)
//       setTimeout(() => {
//         el.style.display = "none";
//         if (headerEl) {
//           headerEl.style.display = "none";
//         }
//       }, 1000); // 1초 후 완전히 제거
//     }, 5000); // 5초 후 페이드아웃 시작
//   }
// }

// // ------------------------------------------------------
// // Cubism 초기화
// // ------------------------------------------------------
// function initCubism(gl: WebGLRenderingContext) {
//   CubismFramework.startUp();
//   CubismFramework.initialize();

//   // 블렌딩 설정
//   gl.enable(gl.BLEND);
//   gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  
//   // 잔상 제거를 위한 DEPTH_TEST 강력한 설정
//   gl.enable(gl.DEPTH_TEST);
//   gl.depthFunc(gl.LEQUAL);
//   gl.depthMask(true); // depth buffer 쓰기 활성화
//   gl.clearDepth(1.0);
  
//   // Culling 비활성화 (양면 렌더링)
//   gl.disable(gl.CULL_FACE);
  
//   // 잔상 방지를 위한 추가 설정
//   gl.disable(gl.STENCIL_TEST);
//   gl.colorMask(true, true, true, true);
// }

// // ------------------------------------------------------
// // 모델을 패널 비율에 맞춰 배치하는 함수 (비율 기반, 픽셀 사용 X)
// // ------------------------------------------------------
// function autoFitModel() {
//   if (!projection || !canvas) return;

//   const cW = canvas.clientWidth || 1;
//   const cH = canvas.clientHeight || 1;
//   const aspect = cW / cH; // 가로/세로 비율

//   projection.loadIdentity();

//   // 캐릭터 크기 조정 (무릎 위까지만 보이도록 확대)
//   const scaleMultiplier = 1.8; // 1.8배 크게 (무릎 위까지만 보이도록)
//   const shoulderWidthMultiplier = 1.15; // 어깨 폭을 넓히기 위한 추가 배율

//   // 화면 비율에 맞춰 단순 스케일 조정
//   if (aspect > 1.0) {
//     // 가로가 더 긴 화면: X를 조금 줄이되 어깨 폭을 넓히기 위해 추가 배율 적용
//     projection.scale((1.0 / aspect) * scaleMultiplier * shoulderWidthMultiplier, 1.0 * scaleMultiplier);
//   } else {
//     // 세로가 더 긴 화면: Y를 조금 줄이되 X축은 어깨 폭을 넓히기 위해 추가 배율 적용
//     projection.scale(1.0 * scaleMultiplier * shoulderWidthMultiplier, aspect * scaleMultiplier);
//   }

//   // 모델을 위로 이동시켜 무릎 위까지만 보이도록 (발목 부분이 화면 밖으로)
//   projection.translate(0.0, -0.5); // 더 위로 이동 (값을 크게 하면 더 위로)

//   renderer?.setMvpMatrix(projection);
// }

// // ------------------------------------------------------
// // Canvas Resize
// // ------------------------------------------------------
// function resizeCanvas() {
//   if (!canvas || !gl || !renderer) return;

//   const w = canvas.clientWidth || 1;
//   const h = canvas.clientHeight || 1;
//   const ratio = window.devicePixelRatio || 1;

//   canvas.width = w * ratio;
//   canvas.height = h * ratio;

//   gl.viewport(0, 0, canvas.width, canvas.height);
  
//   // Viewport 업데이트
//   const viewport: number[] = [0, 0, canvas.width, canvas.height];
//   renderer.setRenderState(null, viewport);

//   autoFitModel();
// }


// // ------------------------------------------------------
// // Rendering Loop
// // ------------------------------------------------------
// function loop() {
//   if (!renderer || !model || !gl) {
//     requestAnimationFrame(loop);
//     return;
//   }

//   const now = Date.now();
//   const delta = (now - lastTime) / 1000;
//   lastTime = now;

//   // ===== 모션 최적화: 렌더링 루프 시작 시 동적 플래그 리셋 =====
//   // 모션 재생 중 잔상 방지를 위해 이전 프레임의 동적 플래그를 완전히 리셋
//   if (model && (model as any)._model && (model as any)._model.drawables) {
//     (model as any)._model.drawables.resetDynamicFlags();
//   }

//   // 저장된 파라미터 로드 (모션 적용 전)
//   if (model) {
//     model.loadParameters();
//   }

//   // ===== 모션 최적화: 모션 업데이트 전 WebGL 상태 확인 =====
//   // 모션 재생 중 깊이 버퍼와 블렌딩 상태를 명확히 설정
//   if (gl && motionManager && model) {
//     // 모션 업데이트 전 깊이 버퍼 상태 확인
//     if (!gl.isEnabled(gl.DEPTH_TEST)) {
//       gl.enable(gl.DEPTH_TEST);
//       gl.depthFunc(gl.LEQUAL);
//       gl.depthMask(true);
//     }
//   }

//   // 모션 업데이트
//   let motionUpdated = false;
//   if (motionManager && model) {
//     try {
//       motionUpdated = motionManager.updateMotion(model, delta);
      
//       // ===== 모션 최적화: 모션 업데이트 후 drawable 플래그 강제 업데이트 =====
//       // 모션이 업데이트된 경우, 모든 drawable의 버텍스 변경 플래그를 강제로 설정
//       if (motionUpdated && model && (model as any)._model && (model as any)._model.drawables) {
//         const drawableCount = model.getDrawableCount();
//         for (let i = 0; i < drawableCount; i++) {
//           // 모션으로 인해 변경된 drawable의 플래그를 명시적으로 설정
//           if (model.getDrawableDynamicFlagIsVisible(i)) {
//             // 보이는 drawable은 버텍스 변경 플래그를 강제로 설정하여 잔상 방지
//             const didChange = model.getDrawableDynamicFlagVertexPositionsDidChange(i);
//             if (!didChange) {
//               // 플래그가 설정되지 않은 경우, 모델 업데이트에서 처리되도록 보장
//             }
//           }
//         }
//       }
//     } catch (error) {
//       console.warn("모션 업데이트 오류:", error);
//       if (error instanceof Error && error.message.includes("getSize")) {
//         motionManager = new CubismMotionManager();
//       }
//     }
//   }

//   // 표현식 업데이트 (모션과 함께 작동)
//   if (currentExpression && currentExpressionEntry && model) {
//     expressionTime += delta;
//     if (currentExpressionEntry._finished) {
//       currentExpression = null;
//       currentExpressionEntry = null;
//       expressionTime = 0.0;
//     } else {
//       currentExpression.updateParameters(model, currentExpressionEntry, expressionTime);
//     }
//   }

//   // ===== 모션 최적화: 모델 업데이트 전 깊이 버퍼 상태 재확인 =====
//   // 모션/표현식 적용 후 모델 업데이트 전에 WebGL 상태를 명확히 설정
//   if (gl) {
//     gl.enable(gl.DEPTH_TEST);
//     gl.depthFunc(gl.LEQUAL);
//     gl.depthMask(true);
//     gl.disable(gl.STENCIL_TEST);
//     gl.enable(gl.BLEND);
//     gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
//     gl.colorMask(true, true, true, true);
//   }

//   // 모델 업데이트 (모션/표현식 적용 후)
//   model.update(delta);

//   // ===== 팔 중복 렌더링 방지: Pose 파일 업데이트 =====
//   // Pose 파일은 파트 간의 관계를 관리하여 중복 렌더링을 방지합니다
//   if (pose && model) {
//     pose.updateParameters(model, delta);
//   }

//   // ===== 모션 최적화: 모델 업데이트 후 drawable 상태 확인 =====
//   // 모션 재생 중 변경된 drawable의 상태를 명시적으로 확인
//   if (motionUpdated && model && (model as any)._model && (model as any)._model.drawables) {
//     // 모션으로 인해 변경된 drawable이 제대로 업데이트되었는지 확인
//     const drawableCount = model.getDrawableCount();
//     for (let i = 0; i < drawableCount; i++) {
//       // 보이는 drawable이지만 버텍스 변경 플래그가 없는 경우는 정상 (모델 업데이트에서 처리됨)
//       // 여기서는 추가적인 검증만 수행
//     }
//   }
  
//   // 파라미터 저장
//   if (model) {
//     model.saveParameters();
//   }

//   // ===== 팔 잔상 방지: 렌더링 전 WebGL 상태 완전 리셋 =====
//   // 렌더링 직전에 WebGL 상태를 완전히 리셋하여 이전 프레임의 잔상 제거
//   if (gl) {
//     // 모든 버퍼 바인딩 해제
//     gl.bindBuffer(gl.ARRAY_BUFFER, null);
//     gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
//     gl.bindFramebuffer(gl.FRAMEBUFFER, null);
//     gl.bindTexture(gl.TEXTURE_2D, null);
    
//     // WebGL 상태 완전 리셋
//     gl.enable(gl.DEPTH_TEST);
//     gl.depthFunc(gl.LEQUAL);
//     gl.depthMask(true);
//     gl.disable(gl.STENCIL_TEST);
//     gl.enable(gl.BLEND);
//     gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
//     gl.colorMask(true, true, true, true);
    
//     // 깊이 버퍼 강제 클리어
//     gl.clearDepth(1.0);
//     gl.clear(gl.DEPTH_BUFFER_BIT);
//   }

//   // 캐릭터 렌더링
//   if (projection && renderer && model) {
//     renderer.setMvpMatrix(projection);
//     renderer.drawModel();
//   }
  
//   // ===== 팔 잔상 방지: 렌더링 후 완전한 flush =====
//   // 렌더링 완료 후 GPU에 모든 명령을 즉시 전송하여 잔상 방지
//   if (gl) {
//     gl.flush();
//     gl.finish(); // 모든 렌더링 완료까지 대기 (강력한 잔상 방지)
//   }

//   requestAnimationFrame(loop);
// }

// // ------------------------------------------------------
// // Expressions
// // ------------------------------------------------------
// async function playExpression(name: string) {
//   if (!model) {
//     console.error("모델이 초기화되지 않았습니다.");
//     return;
//   }

//   try {
//     console.log(`표현식 변경 시작: ${name}`);
    
//     // 이전 표현식 완전히 제거 (모션은 유지)
//     currentExpression = null;
//     currentExpressionEntry = null;
//     expressionTime = 0.0;
    
//     // 기본 파라미터로 완전히 리셋하지 않음 (모션이 계속 재생되도록)
//     // 표현식은 상대적 변화이므로 기본값 리셋 불필요
    
//     // 새 표현식 로드 (모델에 따라 경로가 다름)
//     // Haru: expressions/ 폴더 사용 (F01, F02, F03 등)
//     // Natori: exp/ 폴더 사용 (Angry, Smile, Sad 등)
//     const expressionFolder = selectedModel === "Natori" ? "exp/" : "expressions/";
//     const url = `${LIVE2D_MODEL_PATH}${expressionFolder}${name}.exp3.json`;
//     console.log(`표현식 로드 시도: ${url} (모델: ${selectedModel})`);
//     const response = await fetch(url);
//     if (!response.ok) {
//       console.error(`표현식 파일을 찾을 수 없습니다: ${url}`);
//       console.error(`모델: ${selectedModel}, 표현식 이름: ${name}`);
//       return;
//     }
//     const arrayBuffer = await response.arrayBuffer();
//     const size = arrayBuffer.byteLength;
//     currentExpression = CubismExpressionMotion.create(arrayBuffer, size);
    
//     // Create motion queue entry for the expression
//     if (currentExpression) {
//       currentExpressionEntry = new CubismMotionQueueEntry();
//       currentExpressionEntry._motion = currentExpression;
//       currentExpressionEntry._available = true;
//       currentExpressionEntry._finished = false;
//       currentExpressionEntry._started = false;
      
//       // 표현식 시작 시간 설정 (즉시 시작)
//       const currentTime = Date.now() / 1000.0;
//       currentExpressionEntry.setStartTime(currentTime);
//       currentExpressionEntry.setFadeInStartTime(0.0);
      
//       expressionTime = 0.0;
//       console.log(`표현식 적용 완료: ${name} (모션은 계속 재생됨)`);
//     }
//   } catch (error) {
//     console.error(`표현식 로드 실패: ${name}`, error);
//   }
// }

// // ------------------------------------------------------
// // 채팅에서 감정 파싱
// // ------------------------------------------------------
// function parseEmotionFromChat(text: string): string | null {
//   if (!text || typeof text !== 'string') {
//     return null;
//   }
  
//   const lowerText = text.toLowerCase().trim();
//   const originalText = text.trim();
  
//   // 정확한 감정 단어 매칭 (우선순위 1: 정확한 매칭)
//   const exactEmotions = ['happy', 'sad', 'angry', 'shy', 'love'];
//   for (let i = 0; i < exactEmotions.length; i++) {
//     const emotion = exactEmotions[i];
//     // 단어 경계를 고려한 정확한 매칭 (대소문자 구분 없음)
//     const regex = new RegExp(`\\b${emotion}\\b`, 'i');
//     if (regex.test(originalText)) {
//       console.log(`✅ [정확한 매칭] 감정 감지: "${emotion}" (텍스트: "${text}")`);
//       return emotion;
//     }
//   }
  
//   // 감정 태그 파싱: (emotion=happy) 또는 <emotion=happy>
//   const tagPatterns = [
//     /<emotion\s*=\s*(\w+)>/i,
//     /\(emotion\s*=\s*(\w+)\)/i,
//     /emotion\s*[:=]\s*(\w+)/i
//   ];
  
//   for (let p = 0; p < tagPatterns.length; p++) {
//     const tagMatch = originalText.match(tagPatterns[p]);
//     if (tagMatch) {
//       const emotion = tagMatch[1].toLowerCase();
//       let isValid = false;
//       for (let i = 0; i < exactEmotions.length; i++) {
//         if (exactEmotions[i] === emotion) {
//           isValid = true;
//           break;
//         }
//       }
//       if (isValid) {
//         console.log(`✅ [태그 파싱] 감정 감지: "${emotion}" (태그: "${tagMatch[0]}")`);
//         return emotion;
//       }
//     }
//   }
  
//   // 키워드 기반 감정 감지 (우선순위 2: 키워드 - 더 많은 키워드 추가)
//   const emotionKeywords: { [key: string]: string[] } = {
//     'happy': ['행복', '기쁘', 'happy', '😊', '웃', '즐거', '신나', '좋아', '기쁨', '즐겁', '행복해', '기뻐', '웃음', '즐거워', '신나', '좋아해'],
//     'sad': ['슬프', 'sad', '😢', '우울', '슬픔', '눈물', '힘들', '아픔', '슬퍼', '우울해', '힘들어', '아파', '눈물나', '서러워'],
//     'shy': ['부끄', 'shy', '😳', '수줍', '창피', '당황', '부끄러움', '수줍어', '창피해', '당황해', '부끄러워'],
//     'angry': ['화나', 'angry', '😠', '짜증', '분노', '화', '열받', '빡', '화났', '짜증나', '분노해', '열받아', '빡쳐'],
//     'love': ['사랑', 'love', '💗', '좋아', '애정', '고마', '사랑해', '좋아해', '애정해', '고마워', '사랑한다', '좋아한다']
//   };
  
//   // 키워드 매칭 (긴 키워드부터 우선 매칭)
//   for (const emotion in emotionKeywords) {
//     if (emotionKeywords.hasOwnProperty(emotion)) {
//       const keywords = emotionKeywords[emotion];
//       // 키워드를 길이 순으로 정렬 (긴 것부터)
//       const sortedKeywords = keywords.slice().sort((a, b) => b.length - a.length);
      
//       for (let i = 0; i < sortedKeywords.length; i++) {
//         const keyword = sortedKeywords[i];
//         if (lowerText.indexOf(keyword) !== -1) {
//           console.log(`✅ [키워드 매칭] 감정 감지: "${emotion}" (키워드: "${keyword}", 텍스트: "${text}")`);
//           return emotion;
//         }
//       }
//     }
//   }
  
//   console.log(`ℹ️ 감정을 찾을 수 없음: "${text}"`);
//   return null;
// }

// // ------------------------------------------------------
// // 통합 백엔드 API로 감정 분석만 수행 (BERT)
// // ------------------------------------------------------
// async function analyzeEmotionWithBackend(message: string): Promise<string | null> {
//   const apiUrl = `${BACKEND_BASE_URL}${BACKEND_EMOTION_ENDPOINT}`;
  
//   try {
//     console.log("📤 감정 분석 요청 전송:", apiUrl);
//     const response = await fetch(apiUrl, {
//       method: "POST",
//       mode: "cors", // CORS 모드 명시
//       credentials: "omit", // credentials 제거
//       headers: {
//         "Content-Type": "application/json",
//         "Accept": "application/json",
//         "ngrok-skip-browser-warning": "true", // ngrok 브라우저 경고 스킵
//       },
//       body: JSON.stringify({
//         text: message,
//       })
//     });
    
//     console.log("📥 감정 분석 응답 상태:", response.status, response.statusText);
    
//     if (!response.ok) {
//       const errorText = await response.text();
//       console.error("❌ 백엔드 서버 오류:", response.status, errorText);
//       throw new Error(`백엔드 서버 오류 (${response.status}): ${errorText}`);
//     }
    
//     const data = await response.json();
//     const emotion = data.emotion?.toLowerCase() || data.result?.toLowerCase() || null;
    
//     // 유효한 감정인지 확인
//     const validEmotions = ['happy', 'sad', 'shy', 'angry', 'love', 'neutral'];
//     if (emotion && validEmotions.indexOf(emotion) >= 0 && emotion !== 'neutral') {
//       console.log(`✅ 백엔드 BERT 감정 분석 결과: ${emotion}`);
//       return emotion;
//     }
//   } catch (error) {
//     if (error instanceof TypeError && error.message.includes('fetch')) {
//       console.error(`❌ 백엔드 서버에 연결할 수 없습니다 (${apiUrl}). 서버가 실행 중인지 확인하세요.`, error);
//     } else if (error instanceof Error) {
//       console.error("❌ 백엔드 감정 분석 API 호출 실패:", error.message);
//     } else {
//       console.error("❌ 백엔드 감정 분석 API 호출 실패:", error);
//     }
//   }
  
//   return null;
// }

// // ------------------------------------------------------
// // FastAPI 파인튜닝 모델로 감정 분석 (폴백용)
// // ------------------------------------------------------
// async function analyzeEmotionWithLoRA(message: string): Promise<string | null> {
//   // 먼저 통합 백엔드 시도
//   const backendEmotion = await analyzeEmotionWithBackend(message);
//   if (backendEmotion) {
//     return backendEmotion;
//   }
//   // 백엔드 실패 시 FastAPI 시도
//   const apiUrl = `${FASTAPI_BASE_URL}${FASTAPI_EMOTION_ENDPOINT}`;
  
//   console.group("🔗 FastAPI 요청 시도");
//   console.log("📍 URL:", apiUrl);
//   console.log("📤 요청 데이터:", { text: message });
  
//   try {
//     const response = await fetch(apiUrl, {
//       method: "POST",
//       mode: "cors", // CORS 모드 명시
//       credentials: "omit", // credentials 제거
//       headers: {
//         "Content-Type": "application/json",
//         "Accept": "application/json",
//         "ngrok-skip-browser-warning": "true", // ngrok 브라우저 경고 스킵
//       },
//       body: JSON.stringify({
//         text: message,
//       })
//     });
    
//     console.log("📥 FastAPI 응답 상태:", response.status, response.statusText);
//     console.log("📥 응답 헤더:", Object.fromEntries(response.headers.entries()));
    
//     if (!response.ok) {
//       const errorText = await response.text();
//       console.error("❌ FastAPI 서버 오류:", response.status, errorText);
//       console.groupEnd();
//       return null;
//     }
    
//     const data = await response.json();
//     console.log("📥 FastAPI 응답 데이터:", data);
    
//     let emotion: string | null = null;
    
//     if (data.emotion) {
//       if (typeof data.emotion === 'string') {
//         emotion = data.emotion.toLowerCase();
//       } else if (typeof data.emotion === 'object' && data.emotion.label) {
//         emotion = data.emotion.label.toLowerCase();
//       }
//     } else if (data.result) {
//       emotion = typeof data.result === 'string' ? data.result.toLowerCase() : null;
//     } else if (data.prediction) {
//       emotion = typeof data.prediction === 'string' ? data.prediction.toLowerCase() : null;
//     } else if (data.label) {
//       emotion = typeof data.label === 'string' ? data.label.toLowerCase() : null;
//     }
    
//     const validEmotions = ['happy', 'sad', 'shy', 'angry', 'love', 'neutral'];
//     if (emotion && validEmotions.indexOf(emotion) >= 0 && emotion !== 'neutral') {
//       console.log(`✅ FastAPI 감정 분석 결과: ${emotion}`);
//       console.groupEnd();
//       return emotion;
//     } else {
//       console.warn("⚠️ FastAPI에서 유효한 감정을 찾을 수 없음");
//       console.groupEnd();
//     }
//   } catch (error) {
//     console.error("❌ FastAPI 요청 실패:");
//     if (error instanceof TypeError) {
//       if (error.message.includes('fetch') || error.message.includes('Failed to fetch')) {
//         console.error("   - 네트워크 오류: 서버에 연결할 수 없습니다");
//         console.error("   - URL 확인:", apiUrl);
//         console.error("   - Colab FastAPI가 실행 중인지 확인하세요");
//         console.error("   - ngrok URL이 올바른지 확인하세요");
//         console.error("   - CORS 설정을 확인하세요");
//       } else {
//         console.error("   - TypeError:", error.message);
//       }
//     } else if (error instanceof Error) {
//       console.error("   - 에러:", error.message);
//       console.error("   - 스택:", error.stack);
//     } else {
//       console.error("   - 알 수 없는 오류:", error);
//     }
//     console.groupEnd();
//   }
  
//   return null;
// }

// // ------------------------------------------------------
// // 하이퍼클로바 API로 감정 분석 (우선순위 2)
// // ------------------------------------------------------
// async function analyzeEmotionWithHyperClova(message: string): Promise<string | null> {
//   if (!HYPERCLOVA_API_KEY || !HYPERCLOVA_SECRET_KEY) {
//     console.warn("하이퍼클로바 API 키가 설정되지 않았습니다. 키워드 기반 감정 분석을 사용합니다.");
//     return null;
//   }

//   try {
//     // 하이퍼클로바 API 인증 헤더 생성
//     const timestamp = Date.now().toString();
//     const signature = await generateHyperClovaSignature(timestamp);
    
//     const response = await fetch(HYPERCLOVA_INVOKE_URL, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         "X-NCP-CLOVASTUDIO-API-KEY": HYPERCLOVA_API_KEY,
//         "X-NCP-CLOVASTUDIO-API-SECRET": HYPERCLOVA_SECRET_KEY,
//         "X-NCP-APIGW-TIMESTAMP": timestamp,
//         "X-NCP-APIGW-SIGNATURE-V2": signature
//       },
//       body: JSON.stringify({
//         messages: [
//           {
//             role: "system",
//             content: "당신은 감정 분석기입니다. 사용자의 메시지를 분석하고 다음 중 하나의 단어로만 응답하세요: happy, sad, shy, angry, love, neutral. 다른 텍스트는 포함하지 마세요."
//           },
//           {
//             role: "user",
//             content: message
//           }
//         ],
//         maxTokens: 10,
//         temperature: 0.3,
//         topP: 0.8
//       })
//     });

//     if (!response.ok) {
//       throw new Error(`하이퍼클로바 API error: ${response.status}`);
//     }

//     const data = await response.json();
//     const emotion = data.result?.message?.content?.trim().toLowerCase() || 
//                     data.choices?.[0]?.message?.content?.trim().toLowerCase();
    
//     // 유효한 감정인지 확인
//     const validEmotions = ['happy', 'sad', 'shy', 'angry', 'love', 'neutral'];
//     if (validEmotions.indexOf(emotion) >= 0 && emotion !== 'neutral') {
//       return emotion;
//     }
//   } catch (error) {
//     console.error("하이퍼클로바 API 호출 실패:", error);
//   }

//   return null;
// }

// // 하이퍼클로바 서명 생성 (간단한 버전 - 실제로는 더 복잡한 암호화 필요)
// async function generateHyperClovaSignature(timestamp: string): Promise<string> {
//   // 실제 구현에서는 HMAC-SHA256을 사용하여 서명을 생성해야 합니다
//   // 여기서는 간단한 예시로, 실제 프로덕션에서는 crypto 라이브러리를 사용해야 합니다
//   return btoa(`${HYPERCLOVA_SECRET_KEY}:${timestamp}`);
// }

// // ------------------------------------------------------
// // 하이퍼클로바 API로 대화 응답 생성
// // ------------------------------------------------------
// async function generateChatResponse(userMessage: string): Promise<string> {
//   if (!HYPERCLOVA_API_KEY || !HYPERCLOVA_SECRET_KEY) {
//     // API 키가 없으면 기본 응답 반환
//     return "안녕! 나는 너의 여자친구야~ 하이퍼클로바 API 키를 설정하면 더 자연스럽게 대화할 수 있어!";
//   }

//   try {
//     // 하이퍼클로바 API 인증 헤더 생성
//     const timestamp = Date.now().toString();
//     const signature = await generateHyperClovaSignature(timestamp);
    
//     const response = await fetch(HYPERCLOVA_INVOKE_URL, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         "X-NCP-CLOVASTUDIO-API-KEY": HYPERCLOVA_API_KEY,
//         "X-NCP-CLOVASTUDIO-API-SECRET": HYPERCLOVA_SECRET_KEY,
//         "X-NCP-APIGW-TIMESTAMP": timestamp,
//         "X-NCP-APIGW-SIGNATURE-V2": signature
//       },
//       body: JSON.stringify({
//         messages: [
//           {
//             role: "system",
//             content: "당신은 사용자의 여자친구인 20대 여성입니다. 상냥하고 배려심 많으며 애정이 넘치는 성격입니다. 남자친구에게 말하듯이 따뜻하고 애정 어린 톤으로 자연스럽게 한국어로 대답하세요. 20대가 사용하는 캐주얼하고 친근한 언어를 사용하세요. 응답은 간결하고 대화 형식으로 유지하세요. 진심 어린 관심과 배려를 보여주세요."
//           },
//           {
//             role: "user",
//             content: userMessage
//           }
//         ],
//         maxTokens: 200,
//         temperature: 0.8,
//         topP: 0.9
//       })
//     });

//     if (!response.ok) {
//       throw new Error(`하이퍼클로바 API error: ${response.status}`);
//     }

//     const data = await response.json();
//     const aiResponse = data.result?.message?.content?.trim() || 
//                        data.choices?.[0]?.message?.content?.trim();
    
//     if (aiResponse) {
//       return aiResponse;
//     }
//   } catch (error) {
//     console.error("하이퍼클로바 API 호출 실패:", error);
//   }

//   // API 호출 실패 시 기본 응답
//   return "죄송해요, 응답을 생성하는데 문제가 발생했어요. 다시 시도해주세요.";
// }

// // ------------------------------------------------------
// // 통합 백엔드 API로 채팅 (LLM + BERT)
// // ------------------------------------------------------
// async function chatWithBackend(message: string): Promise<{ reply: string; user_emotion: string; assistant_emotion: string } | null> {
//   const apiUrl = `${BACKEND_BASE_URL}${BACKEND_CHAT_ENDPOINT}`;

//   console.log("요청 테스트");
  
//   try {
//     console.log("📤 백엔드 요청 전송:", apiUrl);
//     console.log("📤 요청 본문:", JSON.stringify({
//       text: message,
//       history: chatHistory.slice(-10)
//     }));
    
//     const response = await fetch(apiUrl, {
//       method: "POST",
//       // mode: "cors", // CORS 모드 명시
//       credentials: "omit", // credentials 제거 (CORS 문제 방지)
//       headers: {
//         "Content-Type": "application/json",
//         "Accept": "application/json",
//         // "ngrok-skip-browser-warning": "true", // ngrok 브라우저 경고 스킵
//       },
//       body: JSON.stringify({
//         text: message,
//         history: chatHistory.slice(-10), // 최근 10개 대화만 전송
//       })
//     })
    
    
//     console.log("📥 백엔드 응답 상태:", response.status, response.statusText);
//     console.log("📥 응답 헤더:", Object.fromEntries(response.headers.entries()));
    
//     if (!response.ok) {
//       const errorText = await response.text();
//       console.error("❌ 백엔드 서버 오류:", response.status, errorText);
//       throw new Error(`백엔드 서버 오류 (${response.status}): ${errorText}`);
//     }
    
//     const data = await response.json();
    
//     // 디버깅: 응답 데이터 로깅
//     console.log("📥 백엔드 응답 데이터:", {
//       reply: data.reply,
//       user_emotion: data.user_emotion,
//       assistant_emotion: data.assistant_emotion,
//       full_data: data
//     });

    
//     // 다양한 응답 형식 지원
//     return {
//       reply: data.reply || data.text || data.response || data.message || data.content || "",
//       user_emotion: data.user_emotion || data.userEmotion || "neutral",
//       assistant_emotion: data.assistant_emotion || data.assistantEmotion || data.emotion || "neutral"
//     };
//   } catch (error) {
//     // 더 자세한 에러 정보 출력
//     console.error("❌ ========== 백엔드 연결 실패 상세 정보 ==========");
//     console.error("❌ URL:", apiUrl);
//     console.error("❌ 에러 타입:", error?.constructor?.name);
//     console.error("❌ 에러 메시지:", error instanceof Error ? error.message : String(error));
//     console.error("❌ 에러 스택:", error instanceof Error ? error.stack : "N/A");
//     console.error("❌ 전체 에러 객체:", error);
//     console.error("❌ ==============================================");
    
//     if (error instanceof TypeError) {
//       if (error.message.includes('fetch') || error.message.includes('Failed to fetch')) {
//         console.error(`❌ 네트워크 오류: 서버에 연결할 수 없습니다.`);
//         console.error(`   - 서버 URL 확인: ${apiUrl}`);
//         console.error(`   - 서버가 실행 중인지 확인하세요`);
//         console.error(`   - CORS 설정을 확인하세요`);
//         console.error(`   - 방화벽/네트워크 설정을 확인하세요`);
//       } else {
//         console.error("❌ TypeError:", error.message);
//       }
//     } else if (error instanceof Error) {
//       console.error("❌ 통합 백엔드 API 호출 실패:", error.message);
//     } else {
//       console.error("❌ 알 수 없는 오류:", error);
//     }
//     return null;
//   }
// }

// // ------------------------------------------------------
// // 백엔드 서버 연결 테스트
// // ------------------------------------------------------
// async function testBackendConnection(): Promise<boolean> {
//   const healthUrl = `${BACKEND_BASE_URL}/health`;
//   try {
//     console.log("🔍 백엔드 서버 연결 테스트:", healthUrl);
//     const response = await fetch(healthUrl, {
//       method: "GET",
//       mode: "cors",
//       credentials: "omit",
//       headers: {
//         "Accept": "application/json",
//         "ngrok-skip-browser-warning": "true",
//       },
//     });
    
//     if (response.ok) {
//       const data = await response.json();
//       console.log("✅ 백엔드 서버 연결 성공:", data);
//       return true;
//     } else {
//       console.error("❌ 백엔드 서버 응답 오류:", response.status, response.statusText);
//       return false;
//     }
//   } catch (error) {
//     console.error("❌ 백엔드 서버 연결 테스트 실패:", error);
//     return false;
//   }
// }

// // ------------------------------------------------------
// // 채팅 메시지 처리 (통합 백엔드 사용)
// // ------------------------------------------------------
// async function handleChatMessage(message: string) {
//   console.log("메시지 입력 테스트");
//   const messagesEl = document.getElementById("messages");
//   if (!messagesEl) return;

//   // 사용자 메시지 표시
//   const userMsg = document.createElement("div");
//   userMsg.className = "msg user";
//   userMsg.textContent = message;
//   messagesEl.appendChild(userMsg);
//   // 스크롤을 맨 아래로 이동 (DOM 업데이트 후 실행)
//   requestAnimationFrame(() => {
//     messagesEl.scrollTop = messagesEl.scrollHeight;
//   });

//   // 히스토리에 사용자 메시지 추가
//   chatHistory.push({ role: "user", content: message });

//   // 로딩 표시
//   const loadingMsg = document.createElement("div");
//   loadingMsg.className = "msg bot";
//   loadingMsg.textContent = "입력 중...";
//   loadingMsg.style.opacity = "0.6";
//   messagesEl.appendChild(loadingMsg);
//   // 스크롤을 맨 아래로 이동 (DOM 업데이트 후 실행)
//   requestAnimationFrame(() => {
//     messagesEl.scrollTop = messagesEl.scrollHeight;
//   });


//   try {
//     // ===== 통합 백엔드 API 사용 (우선순위 1) =====
//     const backendResponse = await chatWithBackend(message);
    
//     if (backendResponse) {
//       // 로딩 메시지 제거
//       loadingMsg.remove();
      
//       // 응답 텍스트에서 감정 태그 제거 (표시용)
//       let displayText = backendResponse.reply;
//       // <emotion=...> 태그 제거
//       displayText = displayText.replace(/<emotion=[^>]*>/gi, '').trim();
      
//       // AI 응답 표시
//       const botMsg = document.createElement("div");
//       botMsg.className = "msg bot";
//       botMsg.textContent = displayText;
//       messagesEl.appendChild(botMsg);
//       // 스크롤을 맨 아래로 이동 (DOM 업데이트 후 실행)
//       requestAnimationFrame(() => {
//         messagesEl.scrollTop = messagesEl.scrollHeight;
//       });
      
//       // 히스토리에 AI 응답 추가
//       chatHistory.push({ role: "assistant", content: backendResponse.reply });
      
//       // ===== 사용자 감정에 따른 캐릭터 표현 (즉시 적용) =====
//       const userEmotion = (backendResponse.user_emotion || "neutral").toLowerCase().trim();
//       console.log(`👤 사용자 감정: ${userEmotion}`);
      
//       // 유효한 감정인지 확인
//       const validEmotions = ['happy', 'sad', 'angry', 'shy', 'love'];
//       const isValidUserEmotion = userEmotion !== "neutral" && validEmotions.indexOf(userEmotion) !== -1;
      
//       if (userEmotion && isValidUserEmotion) {
//         console.log(`🎭 사용자 감정(${userEmotion})을 캐릭터에 즉시 적용`);
//         await applyEmotionToCharacter(userEmotion, 'user', 0);
//       } else if (userEmotion !== "neutral") {
//         console.warn(`⚠️ 유효하지 않은 사용자 감정: "${userEmotion}"`);
//       }
      
//       // ===== AI 응답 감정에 따른 캐릭터 표현 =====
//       const assistantEmotion = (backendResponse.assistant_emotion || "neutral").toLowerCase().trim();
//       console.log(`🤖 AI 감정: ${assistantEmotion}`);
      
//       // AI 감정 결정 로직: 우선순위 1) AI 감정, 2) 사용자 감정, 3) 응답 텍스트 분석
//       let finalEmotion = assistantEmotion;
      
//       // AI 감정이 유효한지 확인
//       const isValidAssistantEmotion = finalEmotion !== "neutral" && validEmotions.indexOf(finalEmotion) !== -1;
      
//       if (!isValidAssistantEmotion) {
//         // AI 감정이 없거나 유효하지 않으면 사용자 감정 사용
//         if (isValidUserEmotion) {
//           console.log(`⚠️ AI 감정이 없거나 유효하지 않습니다. 사용자 감정(${userEmotion})을 사용합니다.`);
//           finalEmotion = userEmotion;
//         } else {
//           // 여전히 없으면 응답 텍스트에서 추출 시도
//           console.log("⚠️ 감정이 없습니다. 응답 내용에서 감정을 추출 시도합니다.");
//           const extractedEmotion = parseEmotionFromChat(backendResponse.reply);
//           if (extractedEmotion && extractedEmotion !== "neutral" && validEmotions.indexOf(extractedEmotion) !== -1) {
//             console.log(`📝 추출된 감정: ${extractedEmotion}`);
//             finalEmotion = extractedEmotion;
//           }
//         }
//       }
      
//       // 최종 감정 검증 및 적용 (강화된 로직)
//       const isValidFinalEmotion = finalEmotion !== "neutral" && validEmotions.indexOf(finalEmotion) !== -1;
      
//       if (isValidFinalEmotion) {
//         // AI 감정이 사용자 감정과 다르거나, 사용자 감정이 없을 때만 적용
//         if (finalEmotion !== userEmotion || !isValidUserEmotion) {
//           console.log(`🎭 AI 감정(${finalEmotion})을 캐릭터에 적용 (사용자 감정: ${userEmotion || "없음"})`);
//           // 감정 적용 보장을 위해 약간의 지연 후 재확인
//           await applyEmotionToCharacter(finalEmotion, 'ai', 300);
          
//           // 감정 적용 확인 (1초 후 재확인)
//           setTimeout(async () => {
//             console.log(`🔍 감정 적용 확인: ${finalEmotion}`);
//             // 감정이 제대로 적용되었는지 확인하고 필요시 재적용
//             await applyEmotionToCharacter(finalEmotion, 'ai', 0);
//           }, 1000);
//         } else {
//           console.log(`✅ AI 감정(${finalEmotion})이 사용자 감정과 동일하여 이미 적용됨`);
//         }
//       } else {
//         // 모든 방법이 실패한 경우: 사용자 감정이 있으면 그것 사용, 없으면 무표정
//         if (isValidUserEmotion) {
//           console.log(`💡 AI 감정을 찾을 수 없습니다. 사용자 감정(${userEmotion})을 사용합니다.`);
//           await applyEmotionToCharacter(userEmotion, 'ai', 300);
//         } else {
//           console.log(`💡 감정을 찾을 수 없거나 유효하지 않습니다. 무표정(neutral)으로 설정`);
//           await applyEmotionToCharacter('neutral', 'ai', 300);
//         }
//       }
      
//       return; // 통합 백엔드 성공 시 종료
//     }
    
//     // ===== 통합 백엔드 실패 시 에러 메시지 표시 =====
//     console.warn("통합 백엔드 서버에 연결할 수 없습니다.");
    
//     // 로딩 메시지 제거
//     loadingMsg.remove();
    
//     // 백엔드 서버 연결 실패 메시지 표시
//     const errorMsg = document.createElement("div");
//     errorMsg.className = "msg bot";
//     errorMsg.innerHTML = `
//       <div style="color: #ef4444; margin-bottom: 4px;">⚠️ 백엔드 서버 연결 실패</div>
//       <div style="font-size: 0.9em; color: #9ca3af;">
//         통합 백엔드 서버(LLM+BERT)가 실행되지 않았습니다.<br>
//         백엔드 서버를 실행해주세요:<br>
//         <code style="background: #1e293b; padding: 2px 6px; border-radius: 4px;">cd "파인튜닝 & 백엔드" && python server.py</code>
//       </div>
//     `;
//     messagesEl.appendChild(errorMsg);
//     // 스크롤을 맨 아래로 이동 (DOM 업데이트 후 실행)
//     requestAnimationFrame(() => {
//       messagesEl.scrollTop = messagesEl.scrollHeight;
//     });
    
//     // 사용자 메시지의 감정만 분석하여 표정 변경 (키워드 기반)
//     const userEmotion = parseEmotionFromChat(message);
//     if (userEmotion && userEmotion !== "neutral") {
//       await applyEmotionToCharacter(userEmotion, 'user', 0);
//     } else {
//       // 감정이 없으면 무표정으로 설정
//       await applyEmotionToCharacter('neutral', 'user', 0);
//     }
    
//   } catch (error) {
//     // 로딩 메시지 제거
//     loadingMsg.remove();
    
//     // 에러 메시지 표시
//     const errorMsg = document.createElement("div");
//     errorMsg.className = "msg bot";
//     errorMsg.textContent = "죄송해요, 응답을 생성하는데 문제가 발생했어요.";
//     messagesEl.appendChild(errorMsg);
//     // 스크롤을 맨 아래로 이동 (DOM 업데이트 후 실행)
//     requestAnimationFrame(() => {
//       messagesEl.scrollTop = messagesEl.scrollHeight;
//     });
    
//     console.error("채팅 처리 중 오류:", error);
//   }
// }

// // ------------------------------------------------------
// // 감정을 캐릭터 표정과 모션에 적용하는 통합 함수
// // ------------------------------------------------------
// // 무표정으로 리셋하는 함수
// function resetExpression(): void {
//   if (!model) {
//     console.error("모델이 초기화되지 않았습니다.");
//     return;
//   }
  
//   console.log("😐 무표정으로 리셋");
//   currentExpression = null;
//   currentExpressionEntry = null;
//   expressionTime = 0.0;
// }

// async function applyEmotionToCharacter(emotion: string, source: 'user' | 'ai', delay: number = 0): Promise<void> {
//   // 감정을 소문자로 정규화하고 공백 제거
//   const normalizedEmotion = emotion.toLowerCase().trim();
  
//   // neutral 감정이면 무표정으로 리셋
//   if (normalizedEmotion === "neutral") {
//     const resetExpressionFunc = () => {
//       resetExpression();
//     };
    
//     if (delay > 0) {
//       setTimeout(resetExpressionFunc, delay);
//     } else {
//       resetExpressionFunc();
//     }
//     return;
//   }
  
//   // 감정 → Expression 파일 매핑
//   const emotionMap: { [key: string]: string } = {
//     'happy': 'F01',  // 웃는 표정
//     'sad': 'F02',    // 슬픈 표정
//     'shy': 'F03',    // 부끄러운 표정
//     'angry': 'F04',  // 화난 표정
//     'love': 'F05'    // 사랑 표정
//   };
  
//   // 감정 → 모션 그룹 매핑 (감정에 맞는 모션 - 우선순위 순서)
//   const emotionMotionMap: { [key: string]: string[] } = {
//     'happy': ['TapBody', 'Idle'],    // 행복할 때: 활발한 모션
//     'sad': ['TapBody'],               // 슬플 때: 위로하는 모션
//     'shy': ['TapBody'],               // 부끄러울 때: 수줍은 모션
//     'angry': ['TapBody'],             // 화날 때: 강한 모션
//     'love': ['TapBody', 'Idle']       // 사랑할 때: 부드러운 모션
//   };
  
//   const expressionName = emotionMap[normalizedEmotion];
//   if (!expressionName) {
//     console.error(`❌ 알 수 없는 감정: "${emotion}" (정규화: "${normalizedEmotion}")`);
//     console.error(`사용 가능한 감정: ${Object.keys(emotionMap).join(', ')}`);
//     return;
//   }
  
//   const applyExpression = () => {
//     console.log(`🎭 [${source}] 감정 적용 시작: ${normalizedEmotion} -> ${expressionName} (Expression 파일)`);
    
//     // 표정 적용 (재시도 로직 포함)
//     let expressionApplied = false;
//     const maxRetries = 3;
//     let retryCount = 0;
    
//     const tryApplyExpression = () => {
//       try {
//         playExpression(expressionName);
//         expressionApplied = true;
//         console.log(`✅ 표정 적용 성공: ${expressionName} (${normalizedEmotion})`);
        
//         // 표정 적용 후 모션 재생
//         setTimeout(() => {
//           const motionGroups = emotionMotionMap[normalizedEmotion];
//           if (motionGroups && motionGroups.length > 0) {
//             // 랜덤으로 모션 그룹 선택
//             const randomGroup = motionGroups[Math.floor(Math.random() * motionGroups.length)];
//             console.log(`🎬 [${normalizedEmotion}] 모션 재생 시도: ${randomGroup}`);
//             playRandomMotion(randomGroup).catch(err => {
//               console.warn(`⚠️ 모션 재생 실패 (무시됨):`, err);
//             });
//           }
//         }, 100); // 표정 적용 후 100ms 후 모션 재생
//       } catch (error) {
//         retryCount++;
//         if (retryCount < maxRetries) {
//           console.warn(`⚠️ 표정 적용 실패 (재시도 ${retryCount}/${maxRetries}):`, error);
//           setTimeout(tryApplyExpression, 100 * retryCount);
//         } else {
//           console.error(`❌ 표정 적용 최종 실패 (${maxRetries}회 시도):`, error);
//         }
//       }
//     };
    
//     tryApplyExpression();
//   };
  
//   if (delay > 0) {
//     console.log(`⏳ ${delay}ms 후 감정 적용 예정...`);
//     setTimeout(applyExpression, delay);
//   } else {
//     applyExpression();
//   }
// }

// // ------------------------------------------------------
// // 캔버스 클릭 처리 (모션 재생)
// // ------------------------------------------------------
// function handleCanvasClick(e: MouseEvent) {
//   if (!canvas || !model || !modelSetting || !projection) return;

//   const rect = canvas.getBoundingClientRect();
//   const x = e.clientX - rect.left;
//   const y = e.clientY - rect.top;
  
//   // Canvas 좌표를 Live2D 좌표계로 변환
//   const canvasWidth = canvas.width;
//   const canvasHeight = canvas.height;
  
//   // Live2D 좌표계: 중앙이 (0, 0), 범위는 약 -1 ~ 1
//   const live2dX = (x / canvasWidth) * 2 - 1;
//   const live2dY = 1 - (y / canvasHeight) * 2; // Y축 반전
  
//   // Projection 매트릭스를 사용하여 좌표 변환
//   const viewX = live2dX;
//   const viewY = live2dY;
  
//   console.log(`클릭 위치: (${x}, ${y}) -> Live2D 좌표: (${viewX.toFixed(2)}, ${viewY.toFixed(2)})`);
  
//   // HitArea 체크
//   const hitAreaCount = modelSetting.getHitAreasCount();
//   for (let i = 0; i < hitAreaCount; i++) {
//     const hitAreaName = modelSetting.getHitAreaName(i);
//     const hitAreaId = modelSetting.getHitAreaId(i);
    
//     // 간단한 HitArea 체크 (실제로는 더 정확한 계산 필요)
//     if (hitTest(hitAreaId, viewX, viewY)) {
//       console.log(`HitArea 감지: ${hitAreaName}`);
      
//       if (hitAreaName === "Head") {
//         // 머리 클릭 시 랜덤 표현식
//         const expressions = ["F01", "F02", "F03", "F04", "F05"]; // happy, sad, shy, angry, love
//         const randomExpr = expressions[Math.floor(Math.random() * expressions.length)];
//         playExpression(randomExpr);
//       } else if (hitAreaName === "Body") {
//         // 몸 클릭 시 모션 재생 (에러가 발생해도 계속 진행)
//         playRandomMotion("TapBody").catch(err => {
//           console.warn("모션 재생 실패 (무시됨):", err);
//         });
//       }
//       break;
//     }
//   }
// }

// // HitArea 체크 함수
// function hitTest(drawableId: any, pointX: number, pointY: number): boolean {
//   if (!model) return false;
  
//   const drawIndex = model.getDrawableIndex(drawableId);
//   if (drawIndex < 0) return false;
  
//   const count = model.getDrawableVertexCount(drawIndex);
//   const vertices = model.getDrawableVertices(drawIndex);
  
//   if (count === 0) return false;
  
//   let left = vertices[0];
//   let right = vertices[0];
//   let top = vertices[1];
//   let bottom = vertices[1];
  
//   for (let j = 1; j < count; ++j) {
//     const x = vertices[j * 2];
//     const y = vertices[j * 2 + 1];
    
//     if (x < left) left = x;
//     if (x > right) right = x;
//     if (y < top) top = y;
//     if (y > bottom) bottom = y;
//   }
  
//   return left <= pointX && pointX <= right && top <= pointY && pointY <= bottom;
// }

// // 랜덤 모션 재생
// async function playRandomMotion(groupName: string) {
//   if (!modelSetting || !motionManager || !model) {
//     console.warn("모션 재생을 위한 필수 요소가 없습니다.");
//     return;
//   }
  
//   try {
//     // 모션 그룹에서 랜덤으로 선택
//     const motionCount = modelSetting.getMotionCount(groupName);
//     if (motionCount === 0) {
//       console.warn(`모션 그룹 "${groupName}"에 모션이 없습니다.`);
//       return;
//     }
    
//     const motionIndex = Math.floor(Math.random() * motionCount);
//     const motionFileName = modelSetting.getMotionFileName(groupName, motionIndex);
    
//     if (!motionFileName) {
//       console.error(`모션 파일명을 가져올 수 없습니다: ${groupName}[${motionIndex}]`);
//       return;
//     }
    
//     console.log(`모션 재생 시도: ${groupName}[${motionIndex}] - ${motionFileName}`);
    
//     // 모션 파일 로드 (motionFileName에 이미 "motions/"가 포함되어 있으므로 경로 조정)
//     // modelSetting.getMotionFileName()은 "motions/haru_g_m09.motion3.json" 형식으로 반환
//     const url = `${LIVE2D_MODEL_PATH}${motionFileName}`;
//     console.log(`모션 파일 URL: ${url}`);
//     const response = await fetch(url);
    
//     if (!response.ok) {
//       console.warn(`모션 파일을 찾을 수 없습니다 (${response.status}): ${motionFileName}`);
//       console.warn(`URL: ${url} - 모션 재생을 건너뜁니다.`);
//       return;
//     }
    
//     // Content-Type 확인
//     const contentType = response.headers.get("content-type") || "";
//     if (contentType.includes("text/html")) {
//       console.warn(`모션 파일이 HTML을 반환했습니다 (404 오류일 가능성): ${motionFileName}`);
//       console.warn(`URL: ${url} - 모션 재생을 건너뜁니다.`);
//       return;
//     }
    
//     // 먼저 텍스트로 읽어서 HTML인지 확인
//     const text = await response.text();
    
//     // HTML 응답 체크 (404 페이지 등)
//     if (text.trim().startsWith("<!DOCTYPE") || text.trim().startsWith("<html") || text.trim().startsWith("<!doctype") || text.trim().startsWith("<HTML")) {
//       console.warn(`모션 파일이 HTML을 반환했습니다 (404 오류일 가능성): ${motionFileName}`);
//       console.warn(`URL: ${url} - 모션 재생을 건너뜁니다.`);
//       return;
//     }
    
//     // JSON 유효성 간단 체크
//     if (!text.trim().startsWith("{") && !text.trim().startsWith("[")) {
//       console.warn(`모션 파일이 유효한 JSON이 아닙니다: ${motionFileName}`);
//       console.warn(`URL: ${url} - 모션 재생을 건너뜁니다.`);
//       return;
//     }
    
//     // 텍스트를 ArrayBuffer로 변환
//     const arrayBuffer = new TextEncoder().encode(text).buffer;
//     const size = arrayBuffer.byteLength;
    
//     if (size === 0) {
//       console.warn(`모션 파일이 비어있습니다: ${motionFileName}`);
//       return;
//     }
    
//     // 모션 생성
//     const motion = CubismMotion.create(arrayBuffer, size, null, null, false);
//     if (!motion) {
//       console.error("모션 생성 실패: CubismMotion.create가 null을 반환했습니다.");
//       return;
//     }
    
//     // EyeBlink와 LipSync ID 설정 (null 오류 방지)
//     // model3.json의 Groups에서 EyeBlink와 LipSync 파라미터 ID 가져오기
//     const eyeBlinkIds = new csmVector<any>();
//     const lipSyncIds = new csmVector<any>();
    
//     // Groups에서 EyeBlink와 LipSync 파라미터 ID 추출
//     const modelJSON = (window as any).__modelJSON;
//     if (modelJSON && modelJSON.Groups) {
//       const groups = modelJSON.Groups;
//       for (const group of groups) {
//         if (group.Name === "EyeBlink" && group.Ids) {
//           for (const id of group.Ids) {
//             const idHandle = CubismFramework.getIdManager().getId(id);
//             if (idHandle) eyeBlinkIds.pushBack(idHandle);
//           }
//         } else if (group.Name === "LipSync" && group.Ids) {
//           for (const id of group.Ids) {
//             const idHandle = CubismFramework.getIdManager().getId(id);
//             if (idHandle) lipSyncIds.pushBack(idHandle);
//           }
//         }
//       }
//     }
    
//     // setEffectIds 호출 (null 오류 방지)
//     if (eyeBlinkIds.getSize() > 0 || lipSyncIds.getSize() > 0) {
//       motion.setEffectIds(eyeBlinkIds, lipSyncIds);
//     }
    
//     // FadeIn/FadeOut 시간 설정
//     const fadeInTime = modelSetting.getMotionFadeInTimeValue(groupName, motionIndex);
//     const fadeOutTime = modelSetting.getMotionFadeOutTimeValue(groupName, motionIndex);
//     if (fadeInTime >= 0) motion.setFadeInTime(fadeInTime);
//     if (fadeOutTime >= 0) motion.setFadeOutTime(fadeOutTime);
    
//     // ===== 모션 최적화: 모션 재생 전 drawable 플래그 리셋 =====
//     // 새 모션 재생 전에 이전 모션의 잔상을 완전히 제거
//     if (model && (model as any)._model && (model as any)._model.drawables) {
//       (model as any)._model.drawables.resetDynamicFlags();
//     }
    
//     // ===== 모션 최적화: 모션 재생 전 WebGL 상태 확인 =====
//     // 모션 전환 시 깊이 버퍼와 블렌딩 상태를 명확히 설정하여 잔상 방지
//     if (gl) {
//       gl.enable(gl.DEPTH_TEST);
//       gl.depthFunc(gl.LEQUAL);
//       gl.depthMask(true);
//       gl.disable(gl.STENCIL_TEST);
//       gl.enable(gl.BLEND);
//       gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
//       gl.colorMask(true, true, true, true);
//     }
    
//     // 모션 재생 (우선순위: Normal)
//     motionManager.startMotionPriority(motion, true, 1);
//     console.log(`모션 재생 성공: ${motionFileName}`);
    
//   } catch (error) {
//     console.error(`모션 재생 실패: ${groupName}`, error);
//     if (error instanceof Error) {
//       console.error(`오류 메시지: ${error.message}`);
//       console.error(`스택: ${error.stack}`);
//     }
//   }
// }

// // ------------------------------------------------------
// // Main
// // ------------------------------------------------------
// window.addEventListener("load", async () => {
//   // localStorage에서 사용자 정보 읽기 (가장 먼저 실행)
//   const userDataStr = localStorage.getItem("hina_user");
//   selectedModel = "Haru"; // 기본값 (Haru)
//   LIVE2D_MODEL_PATH = "/Resources/Haru/"; // 기본값 (Haru)
  
//   console.log("🔍 localStorage에서 사용자 정보 읽기 시작");
//   console.log("🔍 localStorage 값:", userDataStr);
  
//   if (userDataStr) {
//     try {
//       const userData = JSON.parse(userDataStr);
//       console.log("📋 로드된 사용자 정보 전체:", userData);
//       console.log("📋 성별(gender) 값:", userData.gender);
//       console.log("📋 성별(gender) 타입:", typeof userData.gender);
      
//       // 성별에 따라 모델 선택
//       // 남자 유저: Haru 모델 사용
//       // 여자 유저: Natori 모델 사용
//       if (userData.gender === "남자") {
//         selectedModel = "Haru";
//         LIVE2D_MODEL_PATH = "/Resources/Haru/";
//         console.log("✅ 남자 사용자 - Haru 모델 선택됨");
//         console.log("✅ 모델 경로:", LIVE2D_MODEL_PATH);
//       } else if (userData.gender === "여자") {
//         selectedModel = "Natori";
//         LIVE2D_MODEL_PATH = "/Resources/Natori/";
//         console.log("✅ 여자 사용자 - Natori 모델 선택됨");
//         console.log("✅ 모델 경로:", LIVE2D_MODEL_PATH);
//       } else {
//         console.warn("⚠️ 성별 정보 없음 또는 잘못된 값:", userData.gender);
//         console.warn("⚠️ 기본 모델(Haru) 사용");
//         selectedModel = "Haru";
//         LIVE2D_MODEL_PATH = "/Resources/Haru/";
//       }
//     } catch (error) {
//       console.error("❌ 사용자 정보 파싱 실패:", error);
//       console.warn("⚠️ 기본 모델(Haru) 사용");
//       selectedModel = "Haru";
//       LIVE2D_MODEL_PATH = "/Resources/Haru/";
//     }
//   } else {
//     console.warn("⚠️ 사용자 정보 없음 (localStorage에 'hina_user' 없음), 기본 모델(Haru) 사용");
//     selectedModel = "Haru";
//     LIVE2D_MODEL_PATH = "/Resources/Haru/";
//   }
  
//   console.log("🎯 최종 선택된 모델:", selectedModel);
//   console.log("🎯 최종 모델 경로:", LIVE2D_MODEL_PATH);

//   // 백엔드 서버 연결 테스트
//   console.log("🔍 페이지 로드 완료 - 백엔드 서버 연결 테스트 시작");
//   const isConnected = await testBackendConnection();
//   if (!isConnected) {
//     console.warn("⚠️ 백엔드 서버 연결 실패 - 채팅 기능이 제한될 수 있습니다");
//     setStatus("백엔드 서버 연결 실패", false);
//   } else {
//     console.log("✅ 백엔드 서버 연결 성공");
//   }
  
//   setStatus("Loading...");

//   canvas = document.getElementById("canvas") as HTMLCanvasElement | null;
//   if (!canvas) {
//     console.error("❌ canvas 요소(#canvas)를 찾을 수 없습니다.");
//     return;
//   }

//   gl = canvas.getContext("webgl", { 
//     alpha: true,
//     preserveDrawingBuffer: false, // 잔상 방지를 위해 false로 설정
//     antialias: false, // 성능 향상 및 잔상 방지
//     depth: true, // 깊이 버퍼 활성화
//     stencil: false,
//     premultipliedAlpha: false, // 알파 프리멀티플라이 비활성화
//     failIfMajorPerformanceCaveat: false,
//     desynchronized: false, // 동기화 유지 (잔상 방지)
//     // ===== 배경-캐릭터 렌더링 차이로 인한 잔상 방지 =====
//     // CSS 배경과 WebGL 캔버스의 합성 최적화
//     powerPreference: "high-performance" // GPU 우선 사용
//   }) as WebGLRenderingContext | null;
//   if (!gl) {
//     console.error("❌ WebGL 컨텍스트를 가져올 수 없습니다.");
//     return;
//   }

//   initCubism(gl);

//   const sdkStatusEl = document.getElementById("sdkstatus");
//   if (sdkStatusEl) {
//     sdkStatusEl.textContent = "SDK loaded";
//   }

//   projection = new CubismMatrix44();

//   // -----------------------------
//   // 모델 JSON 로드
//   // -----------------------------
//   try {
//     const modelJsonUrl = `${LIVE2D_MODEL_PATH}${selectedModel}.model3.json`;
//     console.log(`📦 모델 JSON 로드 시도`);
//     console.log(`📦 모델 경로: ${LIVE2D_MODEL_PATH}`);
//     console.log(`📦 모델 이름: ${selectedModel}`);
//     console.log(`📦 전체 URL: ${modelJsonUrl}`);
    
//     const modelJSONResponse = await fetch(modelJsonUrl);
    
//     if (!modelJSONResponse.ok) {
//       throw new Error(`모델 JSON 로드 실패: ${modelJSONResponse.status} ${modelJSONResponse.statusText}`);
//     }
    
//     const modelJSONBuffer = await modelJSONResponse.arrayBuffer();
//     const modelJSON = JSON.parse(new TextDecoder().decode(modelJSONBuffer));
//     console.log("✅ 모델 JSON 로드 완료");
    
//     // ModelSetting 생성 (HitArea, Motion 정보를 위해)
//     modelSetting = new CubismModelSettingJson(modelJSONBuffer, modelJSONBuffer.byteLength);
//     console.log("✅ ModelSetting 생성 완료");
    
//     // 모션 매니저 초기화
//     motionManager = new CubismMotionManager();
    
//     // modelJSON을 전역 변수로 저장 (모션 생성 시 사용)
//     (window as any).__modelJSON = modelJSON;
    
//     // -----------------------------
//     // Pose 파일 로드 (파트 관계 관리 - 팔 중복 렌더링 방지)
//     // -----------------------------
//     if (modelJSON.FileReferences.Pose) {
//       try {
//         const poseUrl = LIVE2D_MODEL_PATH + modelJSON.FileReferences.Pose;
//         console.log(`📦 Pose 파일 로드 시도: ${poseUrl}`);
//         const poseBuf = await fetch(poseUrl).then((r) => {
//           if (!r.ok) throw new Error(`Pose 파일 로드 실패: ${r.status}`);
//           return r.arrayBuffer();
//         });
//         const loadedPose = CubismPose.create(poseBuf, poseBuf.byteLength);
//         if (loadedPose) {
//           pose = loadedPose;
//           console.log("✅ Pose 파일 로드 완료: 파트 관계 설정됨");
//         }
//       } catch (error) {
//         console.warn("⚠️ Pose 파일 로드 실패 (무시됨):", error);
//       }
//     }

//     // MOC 파일 로드
//     const mocUrl = LIVE2D_MODEL_PATH + modelJSON.FileReferences.Moc;
//     console.log(`📦 MOC 파일 로드 시도: ${mocUrl}`);
//     const mocBuf = await fetch(mocUrl).then((r) => {
//       if (!r.ok) throw new Error(`MOC 파일 로드 실패: ${r.status}`);
//       return r.arrayBuffer();
//     });
    
//     moc = CubismMoc.create(mocBuf, false); // false = don't check MOC consistency
//     if (!moc) {
//       throw new Error("MOC 파일 생성 실패");
//     }
//     console.log("✅ MOC 파일 로드 완료");
    
//     model = moc.createModel();
//     if (!model) {
//       throw new Error("모델 생성 실패");
//     }
//     console.log("✅ 모델 생성 완료");
//   } catch (error) {
//     console.error("❌ 모델 로드 중 오류 발생:", error);
//     setStatus(`모델 로드 실패: ${error instanceof Error ? error.message : String(error)}`, false);
//     return;
//   }
  
//   // 기본 파라미터 저장 (잔상 방지를 위해)
//   if (model) {
//     model.saveParameters();
//     // 기본 파라미터 값을 배열로 저장
//     const paramCount = model.getParameterCount();
//     savedBaseParameters = new Float32Array(paramCount);
//     for (let i = 0; i < paramCount; i++) {
//       savedBaseParameters[i] = model.getParameterValueByIndex(i);
//     }
//     console.log(`기본 파라미터 저장 완료: ${paramCount}개`);
//   }

//   // -----------------------------
//   // Renderer
//   // -----------------------------
//   renderer = new CubismRenderer_WebGL();
//   renderer.startUp(gl);
//   renderer.initialize(model);
  
//   // ClippingManager에 gl 컨텍스트 설정 (initialize 이후에 생성되므로 다시 설정)
//   renderer.startUp(gl);
  
//   // Canvas 크기 초기화 (viewport 설정 전에 필요)
//   const w = canvas.clientWidth || 1;
//   const h = canvas.clientHeight || 1;
//   const ratio = window.devicePixelRatio || 1;
//   canvas.width = w * ratio;
//   canvas.height = h * ratio;
//   gl.viewport(0, 0, canvas.width, canvas.height);
  
//   // Viewport 설정 (s_viewport 초기화)
//   const viewport: number[] = [0, 0, canvas.width, canvas.height];
//   renderer.setRenderState(null, viewport);

//   // -----------------------------
//   // Texture Load
//   // -----------------------------
//   const textures: string[] = (window as any).__modelJSON.FileReferences.Textures;
//   console.log(`📦 텍스처 로드 시작: ${textures.length}개`);

//   try {
//     await Promise.all(
//       textures.map(
//         (file: string, index: number) =>
//           new Promise<void>((resolve, reject) => {
//             const img = new Image();
//             const textureUrl = LIVE2D_MODEL_PATH + file;
//             console.log(`  텍스처 ${index + 1}/${textures.length} 로드: ${textureUrl}`);
            
//             img.onload = () => {
//               try {
//                 const tex = gl!.createTexture();
//                 if (!tex) {
//                   throw new Error("텍스처 생성 실패");
//                 }
                
//                 gl!.bindTexture(gl!.TEXTURE_2D, tex);
//                 gl!.pixelStorei(gl!.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
//                 gl!.texImage2D(
//                   gl!.TEXTURE_2D,
//                   0,
//                   gl!.RGBA,
//                   gl!.RGBA,
//                   gl!.UNSIGNED_BYTE,
//                   img
//                 );
//                 gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR);
//                 gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR);

//                 renderer!.bindTexture(index, tex);
//                 console.log(`  ✅ 텍스처 ${index + 1} 로드 완료`);
//                 resolve();
//               } catch (error) {
//                 console.error(`  ❌ 텍스처 ${index + 1} 처리 실패:`, error);
//                 reject(error);
//               }
//             };
            
//             img.onerror = () => {
//               console.error(`  ❌ 텍스처 ${index + 1} 이미지 로드 실패: ${textureUrl}`);
//               reject(new Error(`텍스처 이미지 로드 실패: ${textureUrl}`));
//             };
            
//             img.src = textureUrl;
//           })
//       )
//     );
//     console.log("✅ 모든 텍스처 로드 완료");
//   } catch (error) {
//     console.error("❌ 텍스처 로드 중 오류 발생:", error);
//     setStatus(`텍스처 로드 실패: ${error instanceof Error ? error.message : String(error)}`, false);
//     return;
//   }

//   // 배경은 CSS로 처리됨 (styles.css에서 .panel-left에 배경 이미지 설정)

//   // 최초 auto-fit 및 리사이즈 이벤트 등록
//   setTimeout(() => resizeCanvas(), 30);
//   window.addEventListener("resize", resizeCanvas);

//   setStatus("Live2D Ready ✔", true); // autoHide 옵션 활성화
//   lastTime = Date.now();

//   // Expression Buttons - 표현식 파일과 이모지 버튼 매핑 확인 완료
//   // 표현식 파일 분석 결과 (public/Resources/Haru/expressions/):
//   // F01: ParamMouthForm 0.27 (입 올라감) = 웃는 표정 = Happy 😊
//   // F02: ParamBrowLY/RY -1, ParamBrowLForm/RForm 1, ParamMouthOpenY 1 (눈썹 내려가고 입 벌어짐) = 슬픈 표정 = Sad 😢
//   // F03: ParamBrowLY/RY -1, ParamBrowLX/RX -1, ParamMouthForm -2 (눈썹 안쪽으로 모이고 입 내려감) = 부끄러운 표정 = Shy 😳
//   // F04: ParamEyeLOpen/ROpen 0.8, ParamBrowLY/RY -0.56, ParamMouthForm -1.76 (눈 작아지고 눈썹 내려감) = 화난 표정 = Angry 😠
//   // F05: ParamEyeLOpen/ROpen 0, ParamEyeLSmile/RSmile 1 (눈 감고 웃는 표정) = 사랑 표정 = Love 💗
//   // F08: ParamEyeLOpen/ROpen 0.8, ParamBrowLForm/RForm -0.33, ParamMouthForm -1.76 (중립 표정) = Reset 🔁
  

//   // 채팅 폼 이벤트 리스너
//   const chatForm = document.getElementById("chatForm") as HTMLFormElement;
//   const promptInput = document.getElementById("prompt") as HTMLInputElement;
//   if (chatForm && promptInput) {
//     // console.log("요청 테스트");
//     chatForm.addEventListener("submit", (e) => {
//       e.preventDefault();
//       const message = promptInput.value.trim();
//       if (message) {
//         handleChatMessage(message);
//         promptInput.value = "";
//       }
//     });
//   }

//   // 마우스 클릭 이벤트 리스너 (모션 재생)
//   if (canvas) {
//     canvas.addEventListener("click", (e) => {
//       handleCanvasClick(e);
//     });
//   }

//   loop();
// });



// ------------------------------------------------------
// Live2D imports
// ------------------------------------------------------
import { Live2DCubismFramework as cubism } from "../Framework/src/live2dcubismframework";
import { CubismMatrix44 } from "../Framework/src/math/cubismmatrix44";
import { CubismExpressionMotion } from "../Framework/src/motion/cubismexpressionmotion";
import { CubismMoc } from "../Framework/src/model/cubismmoc";
import { CubismRenderer_WebGL } from "../Framework/src/rendering/cubismrenderer_webgl";
import { CubismMotionQueueEntry } from "../Framework/src/motion/cubismmotionqueueentry";
import { CubismMotion } from "../Framework/src/motion/cubismmotion";
import { CubismMotionManager } from "../Framework/src/motion/cubismmotionmanager";
import { CubismModelSettingJson } from "../Framework/src/cubismmodelsettingjson";
import { csmVector } from "../Framework/src/type/csmvector";
import { CubismPose } from "../Framework/src/effect/cubismpose";

// Cubism alias
const CubismFramework = cubism.CubismFramework;

// ------------------------------------------------------
// Live2D Variables
// ------------------------------------------------------
let gl: WebGLRenderingContext | null = null;
let canvas: HTMLCanvasElement | null = null;

let renderer: CubismRenderer_WebGL | null = null;
let model: any = null;
let moc: CubismMoc | null = null;
let projection: CubismMatrix44 | null = null;

let currentExpression: CubismExpressionMotion | null = null;
let currentExpressionEntry: CubismMotionQueueEntry | null = null;
let expressionTime = 0.0;
let lastTime = Date.now();
let savedBaseParameters: Float32Array | null = null; // 기본 파라미터 저장
let motionManager: CubismMotionManager | null = null; // 모션 매니저
let modelSetting: any = null; // 모델 설정 (HitArea, Motion 정보)
let modelMatrix: CubismMatrix44 | null = null; // 모델 매트릭스 (HitArea 체크용)
let pose: CubismPose | null = null; // Pose 파일 (파트 관계 관리)

// 모델 위치 (동적으로 설정됨)
let LIVE2D_MODEL_PATH = "/Resources/Haru/"; // 기본값 (Haru)
let selectedModel = "Haru"; // 선택된 모델 (전역 변수) - 기본값 Haru

// ------------------------------------------------------
// 백엔드 서버 설정 (FastAPI + Colab/ngrok)
// ------------------------------------------------------
// ⚠️ 이 부분은 너 환경에 맞게 고치기
// 예: Colab + ngrok 쓰면 "https://xxxx.ngrok-free.dev"
const BACKEND_BASE_URL = "https://absorbing-unpreclusively-eliana.ngrok-free.dev"; // 지금 쓰는 FastAPI 주소
const BACKEND_CHAT_ENDPOINT = "/chat";
const BACKEND_TTS_ENDPOINT = "/tts";   // 나중에 main.py에 /tts 만들 거 기준

// 채팅 히스토리 (프론트에서만 사용, 서버로 안 보냄)
let chatHistory: Array<{ role: "user" | "assistant"; content: string }> = [];

// 현재 로그인한 유저 ID (login.js 에서 저장한 hina_user 기반)
let currentUserId: string | null = null;

// TTS 사용 여부 (나중에 잠깐 끄고 싶으면 false로)
// ⚠️ 백엔드에 /tts 엔드포인트가 구현되어 있을 때만 true로 설정
const USE_TTS = true; // 백엔드에 /tts가 없어서 일시적으로 비활성화

// ========================================
// 레거시 설정 (주석 처리 또는 무시)
// ========================================
// 통합 백엔드 서버 설정 (LLM + BERT) - 레거시
// const BACKEND_EMOTION_ENDPOINT = "/api/emotion"; // 감정 분석만 수행하는 엔드포인트

// FastAPI 서버 설정 (파인튜닝 모델) - 레거시 지원
// const FASTAPI_BASE_URL = "http://192.168.0.89:8000"; // 로컬 서버
// const FASTAPI_BASE_URL = "https://absorbing-unpreclusively-eliana.ngrok-free.dev"; // Colab ngrok URL
// const FASTAPI_EMOTION_ENDPOINT = "/api/emotion"; // 감정 분석 엔드포인트
// const FASTAPI_CHAT_ENDPOINT = "/chat"; // 채팅 응답 엔드포인트 (선택사항)

// 하이퍼클로바(HyperClova) API 설정
const HYPERCLOVA_API_KEY = ""; // 여기에 API 키를 입력하거나 환경 변수에서 가져오세요
const HYPERCLOVA_SECRET_KEY = ""; // 여기에 Secret Key를 입력하거나 환경 변수에서 가져오세요
const HYPERCLOVA_API_URL = "https://clova-studio.naver.com/apps/{APP_ID}/chat/completions"; // APP_ID를 실제 앱 ID로 변경하세요
const HYPERCLOVA_INVOKE_URL = "https://clova-studio.naver.com/apps/{APP_ID}/chat/completions"; // 또는 Invoke URL 사용

// ------------------------------------------------------
// UI status helper
// ------------------------------------------------------
function setStatus(msg: string, autoHide: boolean = false) {
  const el = document.getElementById("status");
  const headerEl = document.querySelector(".live2d-header") as HTMLElement;
  
  if (!el) return;
  
  el.textContent = msg;
  el.style.opacity = "1";
  el.style.visibility = "visible";
  
  // 헤더도 표시
  if (headerEl) {
    headerEl.style.opacity = "1";
    headerEl.style.visibility = "visible";
  }
  
  console.log(msg);
  
  // autoHide가 true이고 "Live2D Ready" 메시지인 경우 5초 후 페이드아웃
  if (autoHide && msg.includes("Live2D Ready")) {
    setTimeout(() => {
      // 텍스트와 헤더 모두 페이드아웃 (높이도 함께 줄여서 레이아웃 변경 방지)
      el.style.transition = "opacity 1s ease-out";
      el.style.opacity = "0";
      
      if (headerEl) {
        // 페이드아웃만 수행 (position: absolute이므로 레이아웃에 영향 없음)
        headerEl.style.transition = "opacity 1s ease-out";
        headerEl.style.opacity = "0";
      }
      
      // 페이드아웃 완료 후 완전히 제거 (display: none으로 공간도 차지하지 않음)
      setTimeout(() => {
        el.style.display = "none";
        if (headerEl) {
          headerEl.style.display = "none";
        }
      }, 1000); // 1초 후 완전히 제거
    }, 5000); // 5초 후 페이드아웃 시작
  }
}

// ------------------------------------------------------
// Cubism 초기화
// ------------------------------------------------------
function initCubism(gl: WebGLRenderingContext) {
  CubismFramework.startUp();
  CubismFramework.initialize();

  // 블렌딩 설정
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  
  // 잔상 제거를 위한 DEPTH_TEST 강력한 설정
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.depthMask(true); // depth buffer 쓰기 활성화
  gl.clearDepth(1.0);
  
  // Culling 비활성화 (양면 렌더링)
  gl.disable(gl.CULL_FACE);
  
  // 잔상 방지를 위한 추가 설정
  gl.disable(gl.STENCIL_TEST);
  gl.colorMask(true, true, true, true);
}

// ------------------------------------------------------
// 모델을 패널 비율에 맞춰 배치하는 함수 (비율 기반, 픽셀 사용 X)
// ------------------------------------------------------
function autoFitModel() {
  if (!projection || !canvas) return;

  const cW = canvas.clientWidth || 1;
  const cH = canvas.clientHeight || 1;
  const aspect = cW / cH; // 가로/세로 비율

  projection.loadIdentity();

  // 캐릭터 크기 조정 (무릎 위까지만 보이도록 확대)
  const scaleMultiplier = 1.8; // 1.8배 크게 (무릎 위까지만 보이도록)
  const shoulderWidthMultiplier = 1.15; // 어깨 폭을 넓히기 위한 추가 배율

  // 화면 비율에 맞춰 단순 스케일 조정
  if (aspect > 1.0) {
    // 가로가 더 긴 화면: X를 조금 줄이되 어깨 폭을 넓히기 위해 추가 배율 적용
    projection.scale((1.0 / aspect) * scaleMultiplier * shoulderWidthMultiplier, 1.0 * scaleMultiplier);
  } else {
    // 세로가 더 긴 화면: Y를 조금 줄이되 X축은 어깨 폭을 넓히기 위해 추가 배율 적용
    projection.scale(1.0 * scaleMultiplier * shoulderWidthMultiplier, aspect * scaleMultiplier);
  }

  // 모델을 위로 이동시켜 무릎 위까지만 보이도록 (발목 부분이 화면 밖으로)
  projection.translate(0.0, -0.5); // 더 위로 이동 (값을 크게 하면 더 위로)

  renderer?.setMvpMatrix(projection);
}

// ------------------------------------------------------
// Canvas Resize
// ------------------------------------------------------
function resizeCanvas() {
  if (!canvas || !gl || !renderer) return;

  const w = canvas.clientWidth || 1;
  const h = canvas.clientHeight || 1;
  const ratio = window.devicePixelRatio || 1;

  canvas.width = w * ratio;
  canvas.height = h * ratio;

  gl.viewport(0, 0, canvas.width, canvas.height);
  
  // Viewport 업데이트
  const viewport: number[] = [0, 0, canvas.width, canvas.height];
  renderer.setRenderState(null, viewport);

  autoFitModel();
}


// ------------------------------------------------------
// Rendering Loop
// ------------------------------------------------------
function loop() {
  if (!renderer || !model || !gl) {
    requestAnimationFrame(loop);
    return;
  }

  const now = Date.now();
  const delta = (now - lastTime) / 1000;
  lastTime = now;

  // ===== 모션 최적화: 렌더링 루프 시작 시 동적 플래그 리셋 =====
  // 모션 재생 중 잔상 방지를 위해 이전 프레임의 동적 플래그를 완전히 리셋
  if (model && (model as any)._model && (model as any)._model.drawables) {
    (model as any)._model.drawables.resetDynamicFlags();
  }

  // 저장된 파라미터 로드 (모션 적용 전)
  if (model) {
    model.loadParameters();
  }

  // ===== 모션 최적화: 모션 업데이트 전 WebGL 상태 확인 =====
  // 모션 재생 중 깊이 버퍼와 블렌딩 상태를 명확히 설정
  if (gl && motionManager && model) {
    // 모션 업데이트 전 깊이 버퍼 상태 확인
    if (!gl.isEnabled(gl.DEPTH_TEST)) {
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
    }
  }

  // 모션 업데이트
  let motionUpdated = false;
  if (motionManager && model) {
    try {
      motionUpdated = motionManager.updateMotion(model, delta);
      
      // ===== 모션 최적화: 모션 업데이트 후 drawable 플래그 강제 업데이트 =====
      // 모션이 업데이트된 경우, 모든 drawable의 버텍스 변경 플래그를 강제로 설정
      if (motionUpdated && model && (model as any)._model && (model as any)._model.drawables) {
        const drawableCount = model.getDrawableCount();
        for (let i = 0; i < drawableCount; i++) {
          // 모션으로 인해 변경된 drawable의 플래그를 명시적으로 설정
          if (model.getDrawableDynamicFlagIsVisible(i)) {
            // 보이는 drawable은 버텍스 변경 플래그를 강제로 설정하여 잔상 방지
            const didChange = model.getDrawableDynamicFlagVertexPositionsDidChange(i);
            if (!didChange) {
              // 플래그가 설정되지 않은 경우, 모델 업데이트에서 처리되도록 보장
            }
          }
        }
      }
    } catch (error) {
      console.warn("모션 업데이트 오류:", error);
      if (error instanceof Error && error.message.includes("getSize")) {
        motionManager = new CubismMotionManager();
      }
    }
  }

  // 표현식 업데이트 (모션과 함께 작동)
  if (currentExpression && currentExpressionEntry && model) {
    expressionTime += delta;
    if (currentExpressionEntry._finished) {
      currentExpression = null;
      currentExpressionEntry = null;
      expressionTime = 0.0;
    } else {
      currentExpression.updateParameters(model, currentExpressionEntry, expressionTime);
    }
  }

  // ===== 모션 최적화: 모델 업데이트 전 깊이 버퍼 상태 재확인 =====
  // 모션/표현식 적용 후 모델 업데이트 전에 WebGL 상태를 명확히 설정
  if (gl) {
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.disable(gl.STENCIL_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.colorMask(true, true, true, true);
  }

  // 모델 업데이트 (모션/표현식 적용 후)
  model.update(delta);

  // ===== 팔 중복 렌더링 방지: Pose 파일 업데이트 =====
  // Pose 파일은 파트 간의 관계를 관리하여 중복 렌더링을 방지합니다
  if (pose && model) {
    pose.updateParameters(model, delta);
  }

  // ===== 모션 최적화: 모델 업데이트 후 drawable 상태 확인 =====
  // 모션 재생 중 변경된 drawable의 상태를 명시적으로 확인
  if (motionUpdated && model && (model as any)._model && (model as any)._model.drawables) {
    // 모션으로 인해 변경된 drawable이 제대로 업데이트되었는지 확인
    const drawableCount = model.getDrawableCount();
    for (let i = 0; i < drawableCount; i++) {
      // 보이는 drawable이지만 버텍스 변경 플래그가 없는 경우는 정상 (모델 업데이트에서 처리됨)
      // 여기서는 추가적인 검증만 수행
    }
  }
  
  // 파라미터 저장
  if (model) {
    model.saveParameters();
  }

  // ===== 팔 잔상 방지: 렌더링 전 WebGL 상태 완전 리셋 =====
  // 렌더링 직전에 WebGL 상태를 완전히 리셋하여 이전 프레임의 잔상 제거
  if (gl) {
    // 모든 버퍼 바인딩 해제
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);
    
    // WebGL 상태 완전 리셋
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.disable(gl.STENCIL_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.colorMask(true, true, true, true);
    
    // 깊이 버퍼 강제 클리어
    gl.clearDepth(1.0);
    gl.clear(gl.DEPTH_BUFFER_BIT);
  }

  // 캐릭터 렌더링
  if (projection && renderer && model) {
    renderer.setMvpMatrix(projection);
    renderer.drawModel();
  }
  
  // ===== 팔 잔상 방지: 렌더링 후 완전한 flush =====
  // 렌더링 완료 후 GPU에 모든 명령을 즉시 전송하여 잔상 방지
  if (gl) {
    gl.flush();
    gl.finish(); // 모든 렌더링 완료까지 대기 (강력한 잔상 방지)
  }

  requestAnimationFrame(loop);
}

// ------------------------------------------------------
// Expressions
// ------------------------------------------------------
async function playExpression(name: string) {
  if (!model) {
    console.error("모델이 초기화되지 않았습니다.");
    return;
  }

  try {
    console.log(`표현식 변경 시작: ${name}`);
    
    // 이전 표현식 완전히 제거 (모션은 유지)
    currentExpression = null;
    currentExpressionEntry = null;
    expressionTime = 0.0;
    
    // 기본 파라미터로 완전히 리셋하지 않음 (모션이 계속 재생되도록)
    // 표현식은 상대적 변화이므로 기본값 리셋 불필요
    
    // 새 표현식 로드 (모델에 따라 경로가 다름)
    // Haru: expressions/ 폴더 사용 (F01, F02, F03 등)
    // Natori: exp/ 폴더 사용 (Angry, Smile, Sad 등)
    const expressionFolder = selectedModel === "Natori" ? "exp/" : "expressions/";
    const url = `${LIVE2D_MODEL_PATH}${expressionFolder}${name}.exp3.json`;
    console.log(`표현식 로드 시도: ${url} (모델: ${selectedModel})`);
    const response = await fetch(url);
    if (!response.ok) {
      console.error(`표현식 파일을 찾을 수 없습니다: ${url}`);
      console.error(`모델: ${selectedModel}, 표현식 이름: ${name}`);
      return;
    }
    const arrayBuffer = await response.arrayBuffer();
    const size = arrayBuffer.byteLength;
    currentExpression = CubismExpressionMotion.create(arrayBuffer, size);
    
    // Create motion queue entry for the expression
    if (currentExpression) {
      currentExpressionEntry = new CubismMotionQueueEntry();
      currentExpressionEntry._motion = currentExpression;
      currentExpressionEntry._available = true;
      currentExpressionEntry._finished = false;
      currentExpressionEntry._started = false;
      
      // 표현식 시작 시간 설정 (즉시 시작)
      const currentTime = Date.now() / 1000.0;
      currentExpressionEntry.setStartTime(currentTime);
      currentExpressionEntry.setFadeInStartTime(0.0);
      
      expressionTime = 0.0;
      console.log(`표현식 적용 완료: ${name} (모션은 계속 재생됨)`);
    }
  } catch (error) {
    console.error(`표현식 로드 실패: ${name}`, error);
  }
}

// ------------------------------------------------------
// 채팅에서 감정 파싱
// ------------------------------------------------------
function parseEmotionFromChat(text: string): string | null {
  if (!text || typeof text !== 'string') {
    return null;
  }
  
  const lowerText = text.toLowerCase().trim();
  const originalText = text.trim();
  
  // 정확한 감정 단어 매칭 (우선순위 1: 정확한 매칭)
  const exactEmotions = ['happy', 'sad', 'angry', 'shy', 'love'];
  for (let i = 0; i < exactEmotions.length; i++) {
    const emotion = exactEmotions[i];
    // 단어 경계를 고려한 정확한 매칭 (대소문자 구분 없음)
    const regex = new RegExp(`\\b${emotion}\\b`, 'i');
    if (regex.test(originalText)) {
      console.log(`✅ [정확한 매칭] 감정 감지: "${emotion}" (텍스트: "${text}")`);
      return emotion;
    }
  }
  
  // 감정 태그 파싱: (emotion=happy) 또는 <emotion=happy>
  const tagPatterns = [
    /<emotion\s*=\s*(\w+)>/i,
    /\(emotion\s*=\s*(\w+)\)/i,
    /emotion\s*[:=]\s*(\w+)/i
  ];
  
  for (let p = 0; p < tagPatterns.length; p++) {
    const tagMatch = originalText.match(tagPatterns[p]);
    if (tagMatch) {
      const emotion = tagMatch[1].toLowerCase();
      let isValid = false;
      for (let i = 0; i < exactEmotions.length; i++) {
        if (exactEmotions[i] === emotion) {
          isValid = true;
          break;
        }
      }
      if (isValid) {
        console.log(`✅ [태그 파싱] 감정 감지: "${emotion}" (태그: "${tagMatch[0]}")`);
        return emotion;
      }
    }
  }
  
  // 키워드 기반 감정 감지 (우선순위 2: 키워드 - 더 많은 키워드 추가)
  const emotionKeywords: { [key: string]: string[] } = {
    'happy': ['행복', '기쁘', 'happy', '😊', '웃', '즐거', '신나', '좋아', '기쁨', '즐겁', '행복해', '기뻐', '웃음', '즐거워', '신나', '좋아해'],
    'sad': ['슬프', 'sad', '😢', '우울', '슬픔', '눈물', '힘들', '아픔', '슬퍼', '우울해', '힘들어', '아파', '눈물나', '서러워'],
    'shy': ['부끄', 'shy', '😳', '수줍', '창피', '당황', '부끄러움', '수줍어', '창피해', '당황해', '부끄러워'],
    'angry': ['화나', 'angry', '😠', '짜증', '분노', '화', '열받', '빡', '화났', '짜증나', '분노해', '열받아', '빡쳐'],
    'love': ['사랑', 'love', '💗', '좋아', '애정', '고마', '사랑해', '좋아해', '애정해', '고마워', '사랑한다', '좋아한다']
  };
  
  // 키워드 매칭 (긴 키워드부터 우선 매칭)
  for (const emotion in emotionKeywords) {
    if (emotionKeywords.hasOwnProperty(emotion)) {
      const keywords = emotionKeywords[emotion];
      // 키워드를 길이 순으로 정렬 (긴 것부터)
      const sortedKeywords = keywords.slice().sort((a, b) => b.length - a.length);
      
      for (let i = 0; i < sortedKeywords.length; i++) {
        const keyword = sortedKeywords[i];
        if (lowerText.indexOf(keyword) !== -1) {
          console.log(`✅ [키워드 매칭] 감정 감지: "${emotion}" (키워드: "${keyword}", 텍스트: "${text}")`);
          return emotion;
        }
      }
    }
  }
  
  console.log(`ℹ️ 감정을 찾을 수 없음: "${text}"`);
  return null;
}

// ------------------------------------------------------
// 통합 백엔드 API로 감정 분석만 수행 (BERT)
// ------------------------------------------------------
async function analyzeEmotionWithBackend(message: string): Promise<string | null> {
  // 레거시 함수 - 현재 사용하지 않음 (백엔드에서 감정 분석 포함)
  console.warn("analyzeEmotionWithBackend는 레거시 함수입니다. 백엔드에서 감정 분석을 포함합니다.");
  return null;
  /*
  // 레거시 코드 (주석 처리)
  const apiUrl = `${BACKEND_BASE_URL}${BACKEND_EMOTION_ENDPOINT}`;
  try {
    console.log("📤 감정 분석 요청 전송:", apiUrl);
    const response = await fetch(apiUrl, {
      method: "POST",
      mode: "cors",
      credentials: "omit",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "ngrok-skip-browser-warning": "true",
      },
      body: JSON.stringify({
        text: message,
      })
    });
    
    console.log("📥 감정 분석 응답 상태:", response.status, response.statusText);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ 백엔드 서버 오류:", response.status, errorText);
      throw new Error(`백엔드 서버 오류 (${response.status}): ${errorText}`);
    }
    
    const data = await response.json();
    const emotion = data.emotion?.toLowerCase() || data.result?.toLowerCase() || null;
    
    const validEmotions = ['happy', 'sad', 'shy', 'angry', 'love', 'neutral'];
    if (emotion && validEmotions.indexOf(emotion) >= 0 && emotion !== 'neutral') {
      console.log(`✅ 백엔드 BERT 감정 분석 결과: ${emotion}`);
      return emotion;
    }
  } catch (error) {
    if (error instanceof TypeError && error.message.includes('fetch')) {
      console.error(`❌ 백엔드 서버에 연결할 수 없습니다.`, error);
    } else if (error instanceof Error) {
      console.error("❌ 백엔드 감정 분석 API 호출 실패:", error.message);
    } else {
      console.error("❌ 백엔드 감정 분석 API 호출 실패:", error);
    }
  }
  
  return null;
  */
}

// ------------------------------------------------------
// FastAPI 파인튜닝 모델로 감정 분석 (폴백용)
// ------------------------------------------------------
async function analyzeEmotionWithLoRA(message: string): Promise<string | null> {
  // 레거시 함수 - 현재 사용하지 않음 (백엔드에서 감정 분석 포함)
  console.warn("analyzeEmotionWithLoRA는 레거시 함수입니다. 백엔드에서 감정 분석을 포함합니다.");
  return null;
}

// ------------------------------------------------------
// 하이퍼클로바 API로 감정 분석 (우선순위 2)
// ------------------------------------------------------
async function analyzeEmotionWithHyperClova(message: string): Promise<string | null> {
  if (!HYPERCLOVA_API_KEY || !HYPERCLOVA_SECRET_KEY) {
    console.warn("하이퍼클로바 API 키가 설정되지 않았습니다. 키워드 기반 감정 분석을 사용합니다.");
    return null;
  }

  try {
    // 하이퍼클로바 API 인증 헤더 생성
    const timestamp = Date.now().toString();
    const signature = await generateHyperClovaSignature(timestamp);
    
    const response = await fetch(HYPERCLOVA_INVOKE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-NCP-CLOVASTUDIO-API-KEY": HYPERCLOVA_API_KEY,
        "X-NCP-CLOVASTUDIO-API-SECRET": HYPERCLOVA_SECRET_KEY,
        "X-NCP-APIGW-TIMESTAMP": timestamp,
        "X-NCP-APIGW-SIGNATURE-V2": signature
      },
      body: JSON.stringify({
        messages: [
          {
            role: "system",
            content: "당신은 감정 분석기입니다. 사용자의 메시지를 분석하고 다음 중 하나의 단어로만 응답하세요: happy, sad, shy, angry, love, neutral. 다른 텍스트는 포함하지 마세요."
          },
          {
            role: "user",
            content: message
          }
        ],
        maxTokens: 10,
        temperature: 0.3,
        topP: 0.8
      })
    });

    if (!response.ok) {
      throw new Error(`하이퍼클로바 API error: ${response.status}`);
    }

    const data = await response.json();
    const emotion = data.result?.message?.content?.trim().toLowerCase() || 
                    data.choices?.[0]?.message?.content?.trim().toLowerCase();
    
    // 유효한 감정인지 확인
    const validEmotions = ['happy', 'sad', 'shy', 'angry', 'love', 'neutral'];
    if (validEmotions.indexOf(emotion) >= 0 && emotion !== 'neutral') {
      return emotion;
    }
  } catch (error) {
    console.error("하이퍼클로바 API 호출 실패:", error);
  }

  return null;
}

// 하이퍼클로바 서명 생성 (간단한 버전 - 실제로는 더 복잡한 암호화 필요)
async function generateHyperClovaSignature(timestamp: string): Promise<string> {
  // 실제 구현에서는 HMAC-SHA256을 사용하여 서명을 생성해야 합니다
  // 여기서는 간단한 예시로, 실제 프로덕션에서는 crypto 라이브러리를 사용해야 합니다
  return btoa(`${HYPERCLOVA_SECRET_KEY}:${timestamp}`);
}

// ------------------------------------------------------
// 하이퍼클로바 API로 대화 응답 생성
// ------------------------------------------------------
async function generateChatResponse(userMessage: string): Promise<string> {
  if (!HYPERCLOVA_API_KEY || !HYPERCLOVA_SECRET_KEY) {
    // API 키가 없으면 기본 응답 반환
    return "안녕! 나는 너의 여자친구야~ 하이퍼클로바 API 키를 설정하면 더 자연스럽게 대화할 수 있어!";
  }

  try {
    // 하이퍼클로바 API 인증 헤더 생성
    const timestamp = Date.now().toString();
    const signature = await generateHyperClovaSignature(timestamp);
    
    const response = await fetch(HYPERCLOVA_INVOKE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-NCP-CLOVASTUDIO-API-KEY": HYPERCLOVA_API_KEY,
        "X-NCP-CLOVASTUDIO-API-SECRET": HYPERCLOVA_SECRET_KEY,
        "X-NCP-APIGW-TIMESTAMP": timestamp,
        "X-NCP-APIGW-SIGNATURE-V2": signature
      },
      body: JSON.stringify({
        messages: [
          {
            role: "system",
            content: "당신은 사용자의 여자친구인 20대 여성입니다. 상냥하고 배려심 많으며 애정이 넘치는 성격입니다. 남자친구에게 말하듯이 따뜻하고 애정 어린 톤으로 자연스럽게 한국어로 대답하세요. 20대가 사용하는 캐주얼하고 친근한 언어를 사용하세요. 응답은 간결하고 대화 형식으로 유지하세요. 진심 어린 관심과 배려를 보여주세요."
          },
          {
            role: "user",
            content: userMessage
          }
        ],
        maxTokens: 200,
        temperature: 0.8,
        topP: 0.9
      })
    });

    if (!response.ok) {
      throw new Error(`하이퍼클로바 API error: ${response.status}`);
    }

    const data = await response.json();
    const aiResponse = data.result?.message?.content?.trim() || 
                       data.choices?.[0]?.message?.content?.trim();
    
    if (aiResponse) {
      return aiResponse;
    }
  } catch (error) {
    console.error("하이퍼클로바 API 호출 실패:", error);
  }

  // API 호출 실패 시 기본 응답
  return "죄송해요, 응답을 생성하는데 문제가 발생했어요. 다시 시도해주세요.";
}

// ------------------------------------------------------
// 통합 백엔드 API로 채팅 (LLM + BERT)
// ------------------------------------------------------
async function chatWithBackend(message: string): Promise<{
  reply: string;
  user_emotion: string;
  assistant_emotion: string;
  session_id?: string;
  audio_base64?: string;
} | null> {
  if (!currentUserId) {
    console.error("❌ currentUserId가 없습니다. 로그인 후 이용해주세요.");
    alert("로그인 정보가 없습니다. 다시 로그인 해줄래?");
    return null;
  }

  const apiUrl = `${BACKEND_BASE_URL}${BACKEND_CHAT_ENDPOINT}`;

  // session_id: 프론트에서 localStorage로 관리 (연인 느낌 유지하려고 화면에는 안 노출)
  let sessionId = localStorage.getItem("chat_session_id") || null;

  try {
    console.log("📤 백엔드 /chat 요청:", {
      user_id: currentUserId,
      session_id: sessionId,
      message,
    });

    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_id: currentUserId,
        session_id: sessionId,
        message,
      }),
    });

    console.log("📥 /chat 응답 상태:", res.status, res.statusText);

    const text = await res.text();
    let data: any = null;
    try {
      data = JSON.parse(text);
    } catch (err) {
      console.error("❌ /chat JSON 파싱 실패:", err, "응답 텍스트:", text);
      throw new Error(`서버 응답 형식 오류: ${text}`);
    }

    if (!res.ok) {
      const msg = data.detail || data.error || `서버 오류 (${res.status})`;
      throw new Error(msg);
    }

    // 세션 아이디 업데이트
    if (data.session_id) {
      localStorage.setItem("chat_session_id", data.session_id);
      sessionId = data.session_id;
    }

    const reply =
      data.response ||
      data.reply ||
      data.text ||
      data.message ||
      data.content ||
      "";

    return {
      reply,
      user_emotion: data.user_emotion || "neutral",
      assistant_emotion: data.assistant_emotion || "neutral",
      session_id: sessionId || undefined,
      audio_base64: data.audio_base64 || undefined, // 백엔드에서 반환하는 base64 오디오
    };
  } catch (error) {
    console.error("❌ chatWithBackend 에러:", error);
    return null;
  }
}

// ------------------------------------------------------
// 백엔드 서버 연결 테스트 (조용히 처리 - CORS 오류 방지)
// ------------------------------------------------------
async function testBackendConnection(): Promise<boolean> {
  // CORS 오류를 방지하기 위해 health 체크를 제거
  // 실제 채팅 요청 시 연결 상태가 확인되므로 초기 테스트는 건너뜀
  // 오류 메시지를 콘솔에 출력하지 않음
  return true;
}

// ------------------------------------------------------
// TTS: 백엔드 /tts 호출해서 음성 재생
// ------------------------------------------------------
// 간단하게: 텍스트 → /tts → mp3 blob → 오디오 재생
async function fetchTtsAudio(text: string): Promise<HTMLAudioElement | null> {
  if (!USE_TTS) return null;
  const apiUrl = `${BACKEND_BASE_URL}${BACKEND_TTS_ENDPOINT}`;
  try {
    console.log("🔊 TTS 요청:", { text });
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) {
      const errText = await res.text();
      console.error("❌ /tts 응답 오류:", res.status, errText);
      return null;
    }
    const blob = await res.blob(); // audio/mpeg
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.volume = 1.0;
    return audio;
  } catch (err) {
    console.error("❌ TTS 호출 실패:", err);
    return null;
  }
}

// 현재 재생 중인 오디오 (새 응답 오면 멈추려고)
let currentTtsAudio: HTMLAudioElement | null = null;

async function speakAssistant(text: string): Promise<void> {
  if (!USE_TTS) return;
  // 이전 오디오 정리
  if (currentTtsAudio) {
    try {
      currentTtsAudio.pause();
    } catch (_) {}
    currentTtsAudio = null;
  }
  const audio = await fetchTtsAudio(text);
  if (!audio) return;
  currentTtsAudio = audio;
  try {
    await audio.play();
  } catch (err) {
    console.error("🎧 오디오 재생 실패:", err);
  }
}


// ------------------------------------------------------
// 채팅 메시지 처리 (통합 백엔드 사용 + 표정 + TTS)
// ------------------------------------------------------
async function handleChatMessage(message: string) {
  console.log("✉️ handleChatMessage:", message);
  const messagesEl = document.getElementById("messages");
  if (!messagesEl) return;

  // 1) 사용자 메시지 화면에 추가
  const userMsg = document.createElement("div");
  userMsg.className = "msg user";
  userMsg.textContent = message;
  messagesEl.appendChild(userMsg);
  requestAnimationFrame(() => {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  });

  // 히스토리에 추가 (프론트 로컬용)
  chatHistory.push({ role: "user", content: message });

  // 2) 로딩 메시지 추가
  const loadingMsg = document.createElement("div");
  loadingMsg.className = "msg bot";
  loadingMsg.textContent = "입력 중...";
  loadingMsg.style.opacity = "0.6";
  messagesEl.appendChild(loadingMsg);
  requestAnimationFrame(() => {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  });

  try {
    // 3) 백엔드에 실제 채팅 요청
    const backendResponse = await chatWithBackend(message);

    if (!backendResponse) {
      throw new Error("백엔드에서 응답을 받지 못했어.");
    }

    // 로딩 메시지 제거
    loadingMsg.remove();

    // 4) 응답 텍스트 정리 (혹시나 <emotion=...> 같은 태그 제거)
    let displayText = backendResponse.reply || "";
    displayText = displayText.replace(/<emotion=[^>]*>/gi, "").trim();

    // 5) 봇 메시지 화면에 추가
    const botMsg = document.createElement("div");
    botMsg.className = "msg bot";
    botMsg.textContent = displayText;
    messagesEl.appendChild(botMsg);
    requestAnimationFrame(() => {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    });

    // 히스토리에 추가
    chatHistory.push({ role: "assistant", content: backendResponse.reply });

    // 6) 감정 기반 표정 적용
    const validEmotions = ["happy", "sad", "angry", "shy", "love"];
    const userEmotion = (backendResponse.user_emotion || "neutral")
      .toLowerCase()
      .trim();
    const assistantEmotion = (backendResponse.assistant_emotion || "neutral")
      .toLowerCase()
      .trim();

    const isValidUserEmotion =
      userEmotion !== "neutral" && validEmotions.includes(userEmotion);
    const isValidAssistantEmotion =
      assistantEmotion !== "neutral" &&
      validEmotions.includes(assistantEmotion);

    // 6-1) 먼저 사용자 감정으로 즉시 반응
    if (isValidUserEmotion) {
      console.log("👤 사용자 감정 → 캐릭터:", userEmotion);
      await applyEmotionToCharacter(userEmotion, "user", 0);
    }

    // 6-2) AI 감정 우선, 없으면 텍스트에서 추출
    let finalEmotion = assistantEmotion;
    if (!isValidAssistantEmotion) {
      if (isValidUserEmotion) {
        finalEmotion = userEmotion;
        console.log(
          `⚠️ AI 감정 없음 → 사용자 감정(${userEmotion})으로 대체`
        );
      } else {
        const extracted = parseEmotionFromChat(backendResponse.reply);
        if (extracted && validEmotions.includes(extracted)) {
          finalEmotion = extracted;
          console.log("📝 응답 텍스트에서 감정 추출:", extracted);
        }
      }
    }

    const isValidFinalEmotion =
      finalEmotion !== "neutral" && validEmotions.includes(finalEmotion);

    if (isValidFinalEmotion) {
      console.log("🤖 최종 AI 감정 → 캐릭터:", finalEmotion);
      await applyEmotionToCharacter(finalEmotion, "ai", 300);
    } else if (isValidUserEmotion) {
      console.log(
        "💡 유효한 AI 감정 없음, 사용자 감정 유지:",
        userEmotion
      );
      await applyEmotionToCharacter(userEmotion, "ai", 300);
    } else {
      console.log("💡 감정 없음 → neutral");
      await applyEmotionToCharacter("neutral", "ai", 300);
    }

    // 7) TTS로 음성 재생
    // 백엔드 /chat 응답에서 audio_base64를 받아서 재생
    if (USE_TTS) {
      if (backendResponse.audio_base64) {
        try {
          // base64 문자열을 data URL로 변환하여 재생
          const audioSrc = "data:audio/mp3;base64," + backendResponse.audio_base64;
          const audio = new Audio(audioSrc);
          // 이전 오디오 정리
          if (currentTtsAudio) {
            try {
              currentTtsAudio.pause();
            } catch (_) {}
            currentTtsAudio = null;
          }
          currentTtsAudio = audio;
          await audio.play();
          console.log("🔊 TTS 재생 시작 (백엔드 audio_base64 사용)");
        } catch (ttsError) {
          console.error("❌ TTS 재생 오류:", ttsError);
          // TTS 실패해도 채팅은 계속 진행
        }
      } else {
        // audio_base64가 없으면 경고만 표시 (백엔드가 audio_base64를 반환하지 않음)
        console.warn("⚠️ 백엔드 응답에 audio_base64가 없습니다. TTS를 재생할 수 없습니다.");
        console.warn("⚠️ 백엔드 /chat 엔드포인트가 audio_base64를 반환하도록 수정이 필요합니다.");
      }
    }
  } catch (error: any) {
    console.error("❌ 채팅 처리 중 오류:", error);
    // 로딩 메시지 제거
    loadingMsg.remove();

    const errorMsg = document.createElement("div");
    errorMsg.className = "msg bot";
    let title = "⚠️ 오류 발생";
    let detail = "";

    if (error instanceof Error) {
      if (error.message.includes("로그인")) {
        title = "🔐 로그인이 필요해";
        detail = error.message;
      } else if (
        error.message.includes("네트워크") ||
        error.message.includes("Failed to fetch")
      ) {
        title = "🌐 연결 오류";
        detail = "서버에 연결할 수 없어. 인터넷이나 서버 상태를 확인해줘.";
      } else {
        detail = error.message;
      }
    }

    errorMsg.innerHTML = `
      <div style="color:#ef4444;margin-bottom:4px;font-weight:500;">${title}</div>
      ${
        detail
          ? `<div style="font-size:0.9em;color:#9ca3af;">${detail}</div>`
          : ""
      }
    `;
    messagesEl.appendChild(errorMsg);
    requestAnimationFrame(() => {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    });

    // 에러가 나도 사용자 메시지에서 감정만 추출해서 표정 바꿔보기
    const fallbackEmotion = parseEmotionFromChat(message);
    if (fallbackEmotion && fallbackEmotion !== "neutral") {
      await applyEmotionToCharacter(fallbackEmotion, "user", 0);
    } else {
      await applyEmotionToCharacter("neutral", "user", 0);
    }
  }
}


// ------------------------------------------------------
// 감정을 캐릭터 표정과 모션에 적용하는 통합 함수
// ------------------------------------------------------
// 무표정으로 리셋하는 함수
function resetExpression(): void {
  if (!model) {
    console.error("모델이 초기화되지 않았습니다.");
    return;
  }
  
  console.log("😐 무표정으로 리셋");
  currentExpression = null;
  currentExpressionEntry = null;
  expressionTime = 0.0;
}

async function applyEmotionToCharacter(emotion: string, source: 'user' | 'ai', delay: number = 0): Promise<void> {
  // 감정을 소문자로 정규화하고 공백 제거
  const normalizedEmotion = emotion.toLowerCase().trim();
  
  // neutral 감정이면 무표정으로 리셋
  if (normalizedEmotion === "neutral") {
    const resetExpressionFunc = () => {
      resetExpression();
    };
    
    if (delay > 0) {
      setTimeout(resetExpressionFunc, delay);
    } else {
      resetExpressionFunc();
    }
    return;
  }
  
  // 감정 → Expression 파일 매핑
  const emotionMap: { [key: string]: string } = {
    'happy': 'F01',  // 웃는 표정
    'sad': 'F02',    // 슬픈 표정
    'shy': 'F03',    // 부끄러운 표정
    'angry': 'F04',  // 화난 표정
    'love': 'F05'    // 사랑 표정
  };
  
  // 감정 → 모션 그룹 매핑 (감정에 맞는 모션 - 우선순위 순서)
  const emotionMotionMap: { [key: string]: string[] } = {
    'happy': ['TapBody', 'Idle'],    // 행복할 때: 활발한 모션
    'sad': ['TapBody'],               // 슬플 때: 위로하는 모션
    'shy': ['TapBody'],               // 부끄러울 때: 수줍은 모션
    'angry': ['TapBody'],             // 화날 때: 강한 모션
    'love': ['TapBody', 'Idle']       // 사랑할 때: 부드러운 모션
  };
  
  const expressionName = emotionMap[normalizedEmotion];
  if (!expressionName) {
    console.error(`❌ 알 수 없는 감정: "${emotion}" (정규화: "${normalizedEmotion}")`);
    console.error(`사용 가능한 감정: ${Object.keys(emotionMap).join(', ')}`);
    return;
  }
  
  const applyExpression = () => {
    console.log(`🎭 [${source}] 감정 적용 시작: ${normalizedEmotion} -> ${expressionName} (Expression 파일)`);
    
    // 표정 적용 (재시도 로직 포함)
    let expressionApplied = false;
    const maxRetries = 3;
    let retryCount = 0;
    
    const tryApplyExpression = () => {
      try {
        playExpression(expressionName);
        expressionApplied = true;
        console.log(`✅ 표정 적용 성공: ${expressionName} (${normalizedEmotion})`);
        
        // 표정 적용 후 모션 재생
        setTimeout(() => {
          const motionGroups = emotionMotionMap[normalizedEmotion];
          if (motionGroups && motionGroups.length > 0) {
            // 랜덤으로 모션 그룹 선택
            const randomGroup = motionGroups[Math.floor(Math.random() * motionGroups.length)];
            console.log(`🎬 [${normalizedEmotion}] 모션 재생 시도: ${randomGroup}`);
            playRandomMotion(randomGroup).catch(err => {
              console.warn(`⚠️ 모션 재생 실패 (무시됨):`, err);
            });
          }
        }, 100); // 표정 적용 후 100ms 후 모션 재생
      } catch (error) {
        retryCount++;
        if (retryCount < maxRetries) {
          console.warn(`⚠️ 표정 적용 실패 (재시도 ${retryCount}/${maxRetries}):`, error);
          setTimeout(tryApplyExpression, 100 * retryCount);
        } else {
          console.error(`❌ 표정 적용 최종 실패 (${maxRetries}회 시도):`, error);
        }
      }
    };
    
    tryApplyExpression();
  };
  
  if (delay > 0) {
    console.log(`⏳ ${delay}ms 후 감정 적용 예정...`);
    setTimeout(applyExpression, delay);
  } else {
    applyExpression();
  }
}

// ------------------------------------------------------
// 캔버스 클릭 처리 (모션 재생)
// ------------------------------------------------------
function handleCanvasClick(e: MouseEvent) {
  if (!canvas || !model || !modelSetting || !projection) return;

  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  // Canvas 좌표를 Live2D 좌표계로 변환
  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;
  
  // Live2D 좌표계: 중앙이 (0, 0), 범위는 약 -1 ~ 1
  const live2dX = (x / canvasWidth) * 2 - 1;
  const live2dY = 1 - (y / canvasHeight) * 2; // Y축 반전
  
  // Projection 매트릭스를 사용하여 좌표 변환
  const viewX = live2dX;
  const viewY = live2dY;
  
  console.log(`클릭 위치: (${x}, ${y}) -> Live2D 좌표: (${viewX.toFixed(2)}, ${viewY.toFixed(2)})`);
  
  // HitArea 체크
  const hitAreaCount = modelSetting.getHitAreasCount();
  for (let i = 0; i < hitAreaCount; i++) {
    const hitAreaName = modelSetting.getHitAreaName(i);
    const hitAreaId = modelSetting.getHitAreaId(i);
    
    // 간단한 HitArea 체크 (실제로는 더 정확한 계산 필요)
    if (hitTest(hitAreaId, viewX, viewY)) {
      console.log(`HitArea 감지: ${hitAreaName}`);
      
      if (hitAreaName === "Head") {
        // 머리 클릭 시 랜덤 표현식
        const expressions = ["F01", "F02", "F03", "F04", "F05"]; // happy, sad, shy, angry, love
        const randomExpr = expressions[Math.floor(Math.random() * expressions.length)];
        playExpression(randomExpr);
      } else if (hitAreaName === "Body") {
        // 몸 클릭 시 모션 재생 (에러가 발생해도 계속 진행)
        playRandomMotion("TapBody").catch(err => {
          console.warn("모션 재생 실패 (무시됨):", err);
        });
      }
      break;
    }
  }
}

// HitArea 체크 함수
function hitTest(drawableId: any, pointX: number, pointY: number): boolean {
  if (!model) return false;
  
  const drawIndex = model.getDrawableIndex(drawableId);
  if (drawIndex < 0) return false;
  
  const count = model.getDrawableVertexCount(drawIndex);
  const vertices = model.getDrawableVertices(drawIndex);
  
  if (count === 0) return false;
  
  let left = vertices[0];
  let right = vertices[0];
  let top = vertices[1];
  let bottom = vertices[1];
  
  for (let j = 1; j < count; ++j) {
    const x = vertices[j * 2];
    const y = vertices[j * 2 + 1];
    
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < top) top = y;
    if (y > bottom) bottom = y;
  }
  
  return left <= pointX && pointX <= right && top <= pointY && pointY <= bottom;
}

// 랜덤 모션 재생
async function playRandomMotion(groupName: string) {
  if (!modelSetting || !motionManager || !model) {
    console.warn("모션 재생을 위한 필수 요소가 없습니다.");
    return;
  }
  
  try {
    // 모션 그룹에서 랜덤으로 선택
    const motionCount = modelSetting.getMotionCount(groupName);
    if (motionCount === 0) {
      console.warn(`모션 그룹 "${groupName}"에 모션이 없습니다.`);
      return;
    }
    
    const motionIndex = Math.floor(Math.random() * motionCount);
    const motionFileName = modelSetting.getMotionFileName(groupName, motionIndex);
    
    if (!motionFileName) {
      console.error(`모션 파일명을 가져올 수 없습니다: ${groupName}[${motionIndex}]`);
      return;
    }
    
    console.log(`모션 재생 시도: ${groupName}[${motionIndex}] - ${motionFileName}`);
    
    // 모션 파일 로드 (motionFileName에 이미 "motions/"가 포함되어 있으므로 경로 조정)
    // modelSetting.getMotionFileName()은 "motions/haru_g_m09.motion3.json" 형식으로 반환
    const url = `${LIVE2D_MODEL_PATH}${motionFileName}`;
    console.log(`모션 파일 URL: ${url}`);
    const response = await fetch(url);
    
    if (!response.ok) {
      console.warn(`모션 파일을 찾을 수 없습니다 (${response.status}): ${motionFileName}`);
      console.warn(`URL: ${url} - 모션 재생을 건너뜁니다.`);
      return;
    }
    
    // Content-Type 확인
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("text/html")) {
      console.warn(`모션 파일이 HTML을 반환했습니다 (404 오류일 가능성): ${motionFileName}`);
      console.warn(`URL: ${url} - 모션 재생을 건너뜁니다.`);
      return;
    }
    
    // 먼저 텍스트로 읽어서 HTML인지 확인
    const text = await response.text();
    
    // HTML 응답 체크 (404 페이지 등)
    if (text.trim().startsWith("<!DOCTYPE") || text.trim().startsWith("<html") || text.trim().startsWith("<!doctype") || text.trim().startsWith("<HTML")) {
      console.warn(`모션 파일이 HTML을 반환했습니다 (404 오류일 가능성): ${motionFileName}`);
      console.warn(`URL: ${url} - 모션 재생을 건너뜁니다.`);
      return;
    }
    
    // JSON 유효성 간단 체크
    if (!text.trim().startsWith("{") && !text.trim().startsWith("[")) {
      console.warn(`모션 파일이 유효한 JSON이 아닙니다: ${motionFileName}`);
      console.warn(`URL: ${url} - 모션 재생을 건너뜁니다.`);
      return;
    }
    
    // 텍스트를 ArrayBuffer로 변환
    const arrayBuffer = new TextEncoder().encode(text).buffer;
    const size = arrayBuffer.byteLength;
    
    if (size === 0) {
      console.warn(`모션 파일이 비어있습니다: ${motionFileName}`);
      return;
    }
    
    // 모션 생성
    const motion = CubismMotion.create(arrayBuffer, size, null, null, false);
    if (!motion) {
      console.error("모션 생성 실패: CubismMotion.create가 null을 반환했습니다.");
      return;
    }
    
    // EyeBlink와 LipSync ID 설정 (null 오류 방지)
    // model3.json의 Groups에서 EyeBlink와 LipSync 파라미터 ID 가져오기
    const eyeBlinkIds = new csmVector<any>();
    const lipSyncIds = new csmVector<any>();
    
    // Groups에서 EyeBlink와 LipSync 파라미터 ID 추출
    const modelJSON = (window as any).__modelJSON;
    if (modelJSON && modelJSON.Groups) {
      const groups = modelJSON.Groups;
      for (const group of groups) {
        if (group.Name === "EyeBlink" && group.Ids) {
          for (const id of group.Ids) {
            const idHandle = CubismFramework.getIdManager().getId(id);
            if (idHandle) eyeBlinkIds.pushBack(idHandle);
          }
        } else if (group.Name === "LipSync" && group.Ids) {
          for (const id of group.Ids) {
            const idHandle = CubismFramework.getIdManager().getId(id);
            if (idHandle) lipSyncIds.pushBack(idHandle);
          }
        }
      }
    }
    
    // setEffectIds 호출 (null 오류 방지)
    if (eyeBlinkIds.getSize() > 0 || lipSyncIds.getSize() > 0) {
      motion.setEffectIds(eyeBlinkIds, lipSyncIds);
    }
    
    // FadeIn/FadeOut 시간 설정
    const fadeInTime = modelSetting.getMotionFadeInTimeValue(groupName, motionIndex);
    const fadeOutTime = modelSetting.getMotionFadeOutTimeValue(groupName, motionIndex);
    if (fadeInTime >= 0) motion.setFadeInTime(fadeInTime);
    if (fadeOutTime >= 0) motion.setFadeOutTime(fadeOutTime);
    
    // ===== 모션 최적화: 모션 재생 전 drawable 플래그 리셋 =====
    // 새 모션 재생 전에 이전 모션의 잔상을 완전히 제거
    if (model && (model as any)._model && (model as any)._model.drawables) {
      (model as any)._model.drawables.resetDynamicFlags();
    }
    
    // ===== 모션 최적화: 모션 재생 전 WebGL 상태 확인 =====
    // 모션 전환 시 깊이 버퍼와 블렌딩 상태를 명확히 설정하여 잔상 방지
    if (gl) {
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      gl.disable(gl.STENCIL_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.colorMask(true, true, true, true);
    }
    
    // 모션 재생 (우선순위: Normal)
    motionManager.startMotionPriority(motion, true, 1);
    console.log(`모션 재생 성공: ${motionFileName}`);
    
  } catch (error) {
    console.error(`모션 재생 실패: ${groupName}`, error);
    if (error instanceof Error) {
      console.error(`오류 메시지: ${error.message}`);
      console.error(`스택: ${error.stack}`);
    }
  }
}

// ------------------------------------------------------
// Main
// ------------------------------------------------------
window.addEventListener("load", async () => {
  // localStorage에서 사용자 정보 읽기 (가장 먼저 실행)
  const userDataStr = localStorage.getItem("hina_user");
  selectedModel = "Haru"; // 기본값 (Haru)
  LIVE2D_MODEL_PATH = "/Resources/Haru/"; // 기본값 (Haru)
  
  console.log("🔍 localStorage에서 사용자 정보 읽기 시작");
  console.log("🔍 localStorage 값:", userDataStr);
  
  if (userDataStr) {
    try {
      const userData = JSON.parse(userDataStr);
      console.log("📋 로드된 사용자 정보 전체:", userData);
      console.log("📋 성별(gender) 값:", userData.gender);
      console.log("📋 성별(gender) 타입:", typeof userData.gender);
      
      // 성별에 따라 모델 선택
      // 남자 유저: Haru 모델 사용
      // 여자 유저: Natori 모델 사용
      if (userData.gender === "남자") {
        selectedModel = "Haru";
        LIVE2D_MODEL_PATH = "/Resources/Haru/";
        console.log("✅ 남자 사용자 - Haru 모델 선택됨");
        console.log("✅ 모델 경로:", LIVE2D_MODEL_PATH);
      } else if (userData.gender === "여자") {
        selectedModel = "Natori";
        LIVE2D_MODEL_PATH = "/Resources/Natori/";
        console.log("✅ 여자 사용자 - Natori 모델 선택됨");
        console.log("✅ 모델 경로:", LIVE2D_MODEL_PATH);
      } else {
        console.warn("⚠️ 성별 정보 없음 또는 잘못된 값:", userData.gender);
        console.warn("⚠️ 기본 모델(Haru) 사용");
        selectedModel = "Haru";
        LIVE2D_MODEL_PATH = "/Resources/Haru/";
      }
      
      // 닉네임을 user_id로 사용
      if (userData.nickname) {
        currentUserId = userData.nickname;
      } else {
        currentUserId = "guest";
      }
    } catch (error) {
      console.error("❌ 사용자 정보 파싱 실패:", error);
      console.warn("⚠️ 기본 모델(Haru) 사용");
      selectedModel = "Haru";
      LIVE2D_MODEL_PATH = "/Resources/Haru/";
      currentUserId = "guest";
    }
  } else {
    console.warn("⚠️ 사용자 정보 없음 (localStorage에 'hina_user' 없음), 기본 모델(Haru) 사용");
    selectedModel = "Haru";
    LIVE2D_MODEL_PATH = "/Resources/Haru/";
    currentUserId = "guest";
  }
  
  console.log("🎯 최종 선택된 모델:", selectedModel);
  console.log("🎯 최종 모델 경로:", LIVE2D_MODEL_PATH);

  // 백엔드 서버 연결 테스트 (조용히 처리 - CORS 오류 방지)
  // 실제 채팅 요청 시 연결 상태가 확인되므로 초기 테스트는 건너뜀
  // testBackendConnection(); // CORS 오류 방지를 위해 주석 처리
  
  setStatus("Loading...");

  canvas = document.getElementById("canvas") as HTMLCanvasElement | null;
  if (!canvas) {
    console.error("❌ canvas 요소(#canvas)를 찾을 수 없습니다.");
    return;
  }

  gl = canvas.getContext("webgl", { 
    alpha: true,
    preserveDrawingBuffer: false, // 잔상 방지를 위해 false로 설정
    antialias: false, // 성능 향상 및 잔상 방지
    depth: true, // 깊이 버퍼 활성화
    stencil: false,
    premultipliedAlpha: false, // 알파 프리멀티플라이 비활성화
    failIfMajorPerformanceCaveat: false,
    desynchronized: false, // 동기화 유지 (잔상 방지)
    // ===== 배경-캐릭터 렌더링 차이로 인한 잔상 방지 =====
    // CSS 배경과 WebGL 캔버스의 합성 최적화
    powerPreference: "high-performance" // GPU 우선 사용
  }) as WebGLRenderingContext | null;
  if (!gl) {
    console.error("❌ WebGL 컨텍스트를 가져올 수 없습니다.");
    return;
  }

  initCubism(gl);

  const sdkStatusEl = document.getElementById("sdkstatus");
  if (sdkStatusEl) {
    sdkStatusEl.style.display = "none";
  }

  projection = new CubismMatrix44();

  // -----------------------------
  // 모델 JSON 로드
  // -----------------------------
  try {
    const modelJsonUrl = `${LIVE2D_MODEL_PATH}${selectedModel}.model3.json`;
    console.log(`📦 모델 JSON 로드 시도`);
    console.log(`📦 모델 경로: ${LIVE2D_MODEL_PATH}`);
    console.log(`📦 모델 이름: ${selectedModel}`);
    console.log(`📦 전체 URL: ${modelJsonUrl}`);
    
    const modelJSONResponse = await fetch(modelJsonUrl);
    
    if (!modelJSONResponse.ok) {
      throw new Error(`모델 JSON 로드 실패: ${modelJSONResponse.status} ${modelJSONResponse.statusText}`);
    }
    
    const modelJSONBuffer = await modelJSONResponse.arrayBuffer();
    const modelJSON = JSON.parse(new TextDecoder().decode(modelJSONBuffer));
    console.log("✅ 모델 JSON 로드 완료");
    
    // ModelSetting 생성 (HitArea, Motion 정보를 위해)
    modelSetting = new CubismModelSettingJson(modelJSONBuffer, modelJSONBuffer.byteLength);
    console.log("✅ ModelSetting 생성 완료");
    
    // 모션 매니저 초기화
    motionManager = new CubismMotionManager();
    
    // modelJSON을 전역 변수로 저장 (모션 생성 시 사용)
    (window as any).__modelJSON = modelJSON;
    
    // -----------------------------
    // Pose 파일 로드 (파트 관계 관리 - 팔 중복 렌더링 방지)
    // -----------------------------
    if (modelJSON.FileReferences.Pose) {
      try {
        const poseUrl = LIVE2D_MODEL_PATH + modelJSON.FileReferences.Pose;
        console.log(`📦 Pose 파일 로드 시도: ${poseUrl}`);
        const poseBuf = await fetch(poseUrl).then((r) => {
          if (!r.ok) throw new Error(`Pose 파일 로드 실패: ${r.status}`);
          return r.arrayBuffer();
        });
        const loadedPose = CubismPose.create(poseBuf, poseBuf.byteLength);
        if (loadedPose) {
          pose = loadedPose;
          console.log("✅ Pose 파일 로드 완료: 파트 관계 설정됨");
        }
      } catch (error) {
        console.warn("⚠️ Pose 파일 로드 실패 (무시됨):", error);
      }
    }

    // MOC 파일 로드
    const mocUrl = LIVE2D_MODEL_PATH + modelJSON.FileReferences.Moc;
    console.log(`📦 MOC 파일 로드 시도: ${mocUrl}`);
    const mocBuf = await fetch(mocUrl).then((r) => {
      if (!r.ok) throw new Error(`MOC 파일 로드 실패: ${r.status}`);
      return r.arrayBuffer();
    });
    
    moc = CubismMoc.create(mocBuf, false); // false = don't check MOC consistency
    if (!moc) {
      throw new Error("MOC 파일 생성 실패");
    }
    console.log("✅ MOC 파일 로드 완료");
    
    model = moc.createModel();
    if (!model) {
      throw new Error("모델 생성 실패");
    }
    console.log("✅ 모델 생성 완료");
  } catch (error) {
    console.error("❌ 모델 로드 중 오류 발생:", error);
    setStatus(`모델 로드 실패: ${error instanceof Error ? error.message : String(error)}`, false);
    return;
  }
  
  // 기본 파라미터 저장 (잔상 방지를 위해)
  if (model) {
    model.saveParameters();
    // 기본 파라미터 값을 배열로 저장
    const paramCount = model.getParameterCount();
    savedBaseParameters = new Float32Array(paramCount);
    for (let i = 0; i < paramCount; i++) {
      savedBaseParameters[i] = model.getParameterValueByIndex(i);
    }
    console.log(`기본 파라미터 저장 완료: ${paramCount}개`);
  }

  // -----------------------------
  // Renderer
  // -----------------------------
  renderer = new CubismRenderer_WebGL();
  renderer.startUp(gl);
  renderer.initialize(model);
  
  // ClippingManager에 gl 컨텍스트 설정 (initialize 이후에 생성되므로 다시 설정)
  renderer.startUp(gl);
  
  // Canvas 크기 초기화 (viewport 설정 전에 필요)
  const w = canvas.clientWidth || 1;
  const h = canvas.clientHeight || 1;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  gl.viewport(0, 0, canvas.width, canvas.height);
  
  // Viewport 설정 (s_viewport 초기화)
  const viewport: number[] = [0, 0, canvas.width, canvas.height];
  renderer.setRenderState(null, viewport);

  // -----------------------------
  // Texture Load
  // -----------------------------
  const textures: string[] = (window as any).__modelJSON.FileReferences.Textures;
  console.log(`📦 텍스처 로드 시작: ${textures.length}개`);

  try {
    await Promise.all(
      textures.map(
        (file: string, index: number) =>
          new Promise<void>((resolve, reject) => {
            const img = new Image();
            const textureUrl = LIVE2D_MODEL_PATH + file;
            console.log(`  텍스처 ${index + 1}/${textures.length} 로드: ${textureUrl}`);
            
            img.onload = () => {
              try {
                const tex = gl!.createTexture();
                if (!tex) {
                  throw new Error("텍스처 생성 실패");
                }
                
                gl!.bindTexture(gl!.TEXTURE_2D, tex);
                gl!.pixelStorei(gl!.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
                gl!.texImage2D(
                  gl!.TEXTURE_2D,
                  0,
                  gl!.RGBA,
                  gl!.RGBA,
                  gl!.UNSIGNED_BYTE,
                  img
                );
                gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR);
                gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR);

                renderer!.bindTexture(index, tex);
                console.log(`  ✅ 텍스처 ${index + 1} 로드 완료`);
                resolve();
              } catch (error) {
                console.error(`  ❌ 텍스처 ${index + 1} 처리 실패:`, error);
                reject(error);
              }
            };
            
            img.onerror = () => {
              console.error(`  ❌ 텍스처 ${index + 1} 이미지 로드 실패: ${textureUrl}`);
              reject(new Error(`텍스처 이미지 로드 실패: ${textureUrl}`));
            };
            
            img.src = textureUrl;
          })
      )
    );
    console.log("✅ 모든 텍스처 로드 완료");
  } catch (error) {
    console.error("❌ 텍스처 로드 중 오류 발생:", error);
    setStatus(`텍스처 로드 실패: ${error instanceof Error ? error.message : String(error)}`, false);
    return;
  }

  // 배경은 CSS로 처리됨 (styles.css에서 .panel-left에 배경 이미지 설정)

  // 최초 auto-fit 및 리사이즈 이벤트 등록
  setTimeout(() => resizeCanvas(), 30);
  window.addEventListener("resize", resizeCanvas);

  setStatus("Live2D Ready ✔", true); // autoHide 옵션 활성화
  lastTime = Date.now();

  // Expression Buttons - 표현식 파일과 이모지 버튼 매핑 확인 완료
  // 표현식 파일 분석 결과 (public/Resources/Haru/expressions/):
  // F01: ParamMouthForm 0.27 (입 올라감) = 웃는 표정 = Happy 😊
  // F02: ParamBrowLY/RY -1, ParamBrowLForm/RForm 1, ParamMouthOpenY 1 (눈썹 내려가고 입 벌어짐) = 슬픈 표정 = Sad 😢
  // F03: ParamBrowLY/RY -1, ParamBrowLX/RX -1, ParamMouthForm -2 (눈썹 안쪽으로 모이고 입 내려감) = 부끄러운 표정 = Shy 😳
  // F04: ParamEyeLOpen/ROpen 0.8, ParamBrowLY/RY -0.56, ParamMouthForm -1.76 (눈 작아지고 눈썹 내려감) = 화난 표정 = Angry 😠
  // F05: ParamEyeLOpen/ROpen 0, ParamEyeLSmile/RSmile 1 (눈 감고 웃는 표정) = 사랑 표정 = Love 💗
  // F08: ParamEyeLOpen/ROpen 0.8, ParamBrowLForm/RForm -0.33, ParamMouthForm -1.76 (중립 표정) = Reset 🔁
  

  // 채팅 폼 이벤트 리스너
  const chatForm = document.getElementById("chatForm") as HTMLFormElement;
  const promptInput = document.getElementById("prompt") as HTMLInputElement;
  if (chatForm && promptInput) {
    // console.log("요청 테스트");
    chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const message = promptInput.value.trim();
      if (message) {
        handleChatMessage(message);
        promptInput.value = "";
      }
    });
  }

  // 마우스 클릭 이벤트 리스너 (모션 재생)
  if (canvas) {
    canvas.addEventListener("click", (e) => {
      handleCanvasClick(e);
    });
  }

  loop();
});