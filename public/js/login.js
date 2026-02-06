// document.getElementById("loginBtn").addEventListener("click", async () => {
//   const nickname = document.getElementById("nickname").value.trim();
//   const password = document.getElementById("password").value.trim();

//   if (!nickname || !password) {
//     alert("닉네임과 비밀번호를 입력하세요.");
//     return;
//   }

//   try {
//     const res = await fetch("/api/login", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ nickname, password }),
//     });

//     const data = await res.json();
//     if (!res.ok) {
//       alert(data.error || "로그인 실패");
//       return;
//     }

//     // localStorage에 저장 (동기적으로 저장되도록 보장)
//     const userData = JSON.stringify(data.user);
//     localStorage.setItem("hina_user", userData);
    
//     // 여러 번 저장 확인 (확실하게 저장되도록)
//     let savedUser = null;
//     for (let i = 0; i < 5; i++) {
//       savedUser = localStorage.getItem("hina_user");
//       if (savedUser && savedUser === userData) {
//         console.log(`로그인 정보 저장 확인 완료 (시도 ${i + 1}/5)`);
//         break;
//       }
//       // 저장이 안 되었으면 다시 저장 시도
//       localStorage.setItem("hina_user", userData);
//       await new Promise(resolve => setTimeout(resolve, 10));
//     }
    
//     if (!savedUser || savedUser !== userData) {
//       console.error("localStorage 저장 실패");
//       alert("로그인 정보 저장에 실패했습니다. 다시 시도해주세요.");
//       return;
//     }
    
//     console.log("로그인 정보 저장 완료:", savedUser);
    
//     // 충분한 지연 후 리다이렉트 (localStorage 저장이 완전히 완료되도록)
//     setTimeout(function() {
//       // 최종 확인
//       const finalCheck = localStorage.getItem("hina_user");
//       if (finalCheck) {
//         console.log("최종 확인 완료, 캐릭터 모델창으로 이동");
//         // 로그인 후 Vite dev 서버로 직접 이동 (원래처럼 작동하도록)
//         window.location.href = "http://localhost:5000/index.html";
//       } else {
//         console.error("리다이렉트 전 최종 확인 실패");
//         alert("로그인 정보가 저장되지 않았습니다. 다시 시도해주세요.");
//       }
//     }, 100); // 100ms 지연으로 충분히 저장되도록 함
//   } catch (err) {
//     console.error(err);
//     alert("서버 연결 실패");
//   }
// });



// // document.getElementById("loginBtn").addEventListener("click", async () => {
// //   const nickname = document.getElementById("nickname").value.trim();
// //   const password = document.getElementById("password").value.trim();

// //   if (!nickname || !password) {
// //     alert("닉네임과 비밀번호를 입력하세요.");
// //     return;
// //   }

// //   try {
// //     const res = await fetch("/api/login", {
// //       method: "POST",
// //       headers: { "Content-Type": "application/json" },
// //       body: JSON.stringify({ nickname, password }),
// //     });

// //     const data = await res.json();
// //     if (!res.ok) {
// //       alert(data.error || "로그인 실패");
// //       return;
// //     }

// //     // localStorage 저장
// //     const userData = JSON.stringify(data.user);
// //     localStorage.setItem("hina_user", userData);

// //     // 여러 번 확인
// //     let savedUser = null;
// //     for (let i = 0; i < 5; i++) {
// //       savedUser = localStorage.getItem("hina_user");
// //       if (savedUser && savedUser === userData) {
// //         console.log(`로그인 정보 저장 확인 완료 (시도 ${i + 1}/5)`);
// //         break;
// //       }
// //       localStorage.setItem("hina_user", userData);
// //       await new Promise(resolve => setTimeout(resolve, 10));
// //     }

// //     if (!savedUser || savedUser !== userData) {
// //       console.error("localStorage 저장 실패");
// //       alert("로그인 정보 저장에 실패했습니다. 다시 시도해주세요.");
// //       return;
// //     }

// //     console.log("로그인 정보 저장 완료:", savedUser);

// //     /* ---------------------------------------------------------
// //        🔥 여기서부터 추가된 부분: FastAPI /generate로 로그 저장
// //        nickname/password + text를 백엔드로 전달
// //     --------------------------------------------------------- */

// //     try {
// //       const genRes = await fetch("https://esperanza-touchable-jovan.ngrok-free.dev/generate", {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify({
// //           text: `로그인 완료: ${nickname}`,
// //           nickname: nickname,
// //           password: password
// //         })
// //       });

// //       const genData = await genRes.json();
// //       console.log("Firestore 저장 응답:", genData);
// //     } catch (err) {
// //       console.error("로그 저장 실패:", err);
// //     }

// //     /* --------------------------------------------------------- */

// //     // 충분한 지연 후 리다이렉트
// //     setTimeout(function() {
// //       const finalCheck = localStorage.getItem("hina_user");
// //       if (finalCheck) {
// //         console.log("최종 확인 완료, 캐릭터 모델창으로 이동");
// //         window.location.href = "http://localhost:5000/index.html";
// //       } else {
// //         console.error("리다이렉트 전 최종 확인 실패");
// //         alert("로그인 정보가 저장되지 않았습니다. 다시 시도해주세요.");
// //       }
// //     }, 100);

// //   } catch (err) {
// //     console.error(err);
// //     alert("서버 연결 실패");
// //   }
// // });


// // document.getElementById("loginBtn").addEventListener("click", async () => {
// //   const nickname = document.getElementById("nickname").value.trim();
// //   const password = document.getElementById("password").value.trim();

// //   if (!nickname || !password) {
// //     alert("닉네임과 비밀번호를 입력하세요.");
// //     return;
// //   }

// //   try {
// //     // 1) 로그인 API 호출 (password 사용)
// //     const res = await fetch("/api/login", {
// //       method: "POST",
// //       headers: { "Content-Type": "application/json" },
// //       body: JSON.stringify({ nickname, password }),
// //     });

// //     const data = await res.json();
// //     if (!res.ok) {
// //       alert(data.error || "로그인 실패");
// //       return;
// //     }

// //     // 2) localStorage에 로그인 정보 저장
// //     const userData = JSON.stringify(data.user);
// //     localStorage.setItem("hina_user", userData);

// //     // 여러 번 확인
// //     let savedUser = null;
// //     for (let i = 0; i < 5; i++) {
// //       savedUser = localStorage.getItem("hina_user");
// //       if (savedUser && savedUser === userData) break;
// //       localStorage.setItem("hina_user", userData);
// //       await new Promise(resolve => setTimeout(resolve, 10));
// //     }

// //     if (!savedUser || savedUser !== userData) {
// //       alert("로그인 정보 저장에 실패했습니다. 다시 시도해주세요.");
// //       return;
// //     }

// //     console.log("로그인 정보 저장 완료:", savedUser);

// //     // 3) Firestore 저장 (password 없이 user_id만)
// //     try {
// //       const genRes = await fetch("https://esperanza-touchable-jovan.ngrok-free.dev/generate", {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify({
// //           text: "로그인 완료",
// //           user_id: nickname
// //         })
// //       });

// //       const genData = await genRes.json();
// //       console.log("Firestore 저장 응답:", genData);
// //     } catch (err) {
// //       console.error("Firestore 로그 저장 실패:", err);
// //     }

// //     // 4) 충분한 지연 후 리다이렉트
// //     setTimeout(() => {
// //       const finalCheck = localStorage.getItem("hina_user");
// //       if (finalCheck) {
// //         console.log("최종 확인 완료, 캐릭터 모델창으로 이동");
// //         window.location.href = "http://localhost:5000/index.html";
// //       } else {
// //         alert("로그인 정보가 저장되지 않았습니다. 다시 시도해주세요.");
// //       }
// //     }, 100);

// //   } catch (err) {
// //     console.error(err);
// //     alert("서버 연결 실패");
// //   }
// // });

// // document.getElementById("loginBtn").addEventListener("click", async () => {
// //   const nickname = document.getElementById("nickname").value.trim();
// //   const password = document.getElementById("password").value.trim();

// //   if (!nickname || !password) {
// //     alert("닉네임과 비밀번호를 입력하세요.");
// //     return;
// //   }

// //   try {
// //     // 1) 로그인 API 호출
// //     const res = await fetch("/api/login", {
// //       method: "POST",
// //       headers: { "Content-Type": "application/json" },
// //       body: JSON.stringify({ nickname, password }),
// //     });

// //     const data = await res.json();
// //     if (!res.ok) {
// //       alert(data.error || "로그인 실패");
// //       return;
// //     }

// //     // 2) localStorage에 로그인 정보 저장
// //     const userData = JSON.stringify(data.user);
// //     localStorage.setItem("hina_user", userData);

// //     let savedUser = null;
// //     for (let i = 0; i < 5; i++) {
// //       savedUser = localStorage.getItem("hina_user");
// //       if (savedUser && savedUser === userData) break;
// //       localStorage.setItem("hina_user", userData);
// //       await new Promise(resolve => setTimeout(resolve, 10));
// //     }

// //     if (!savedUser || savedUser !== userData) {
// //       alert("로그인 정보 저장에 실패했습니다. 다시 시도해주세요.");
// //       return;
// //     }

// //     console.log("로그인 정보 저장 완료:", savedUser);

// //     // 3) Firestore 저장 (text + user_id)
// //     try {
// //       const genRes = await fetch("https://esperanza-touchable-jovan.ngrok-free.dev/generate", {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify({
// //           text: "로그인 완료",   // 실제 챗봇 로그 메시지
// //           user_id: nickname     // 반드시 user_id 키로 nickname 전달
// //         })
// //       });

// //       const genData = await genRes.json();
// //       console.log("Firestore 저장 응답:", genData);
// //     } catch (err) {
// //       console.error("Firestore 로그 저장 실패:", err);
// //     }

// //     // 4) 충분한 지연 후 리다이렉트
// //     setTimeout(() => {
// //       const finalCheck = localStorage.getItem("hina_user");
// //       if (finalCheck) {
// //         console.log("최종 확인 완료, 캐릭터 모델창으로 이동");
// //         window.location.href = "http://localhost:5000/index.html";
// //       } else {
// //         alert("로그인 정보가 저장되지 않았습니다. 다시 시도해주세요.");
// //       }
// //     }, 100);

// //   } catch (err) {
// //     console.error(err);
// //     alert("서버 연결 실패");
// //   }
// // });





// ⭐⭐⭐ 백엔드 URL 설정 (여기만 바꾸면 끝임)
// 로컬 FastAPI (코랩 안 쓰고 PC에서 돌리는 경우)
// const BACKEND_URL = "http://localhost:8000";

// ngrok 사용하는 경우 (코랩)
 const BACKEND_URL = "https://absorbing-unpreclusively-eliana.ngrok-free.dev";

document.getElementById("loginBtn").addEventListener("click", async () => {
  const nickname = document.getElementById("nickname").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!nickname || !password) {
    alert("닉네임과 비밀번호를 입력하세요.");
    return;
  }

  try {
    console.log("로그인 요청:", { nickname, password });

    // ⭐⭐ fetch 경로 반드시 BACKEND_URL 사용
    const res = await fetch(`${BACKEND_URL}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nickname, password }),
    });

    const text = await res.text();

    let data;
    try {
      data = JSON.parse(text);
    } catch (err) {
      console.error("JSON 파싱 실패:", err);
      alert(`서버 오류: ${text}`);
      return;
    }

    if (!res.ok) {
      alert(data.detail || "로그인 실패");
      return;
    }

    // ⭐ localStorage 저장
    localStorage.setItem("hina_user", JSON.stringify({ user_id: nickname }));
    console.log("localStorage 저장 완료:", localStorage.getItem("hina_user"));

    // index.html로 이동
    window.location.href = "/index.html";

  } catch (err) {
    console.error("로그인 에러:", err);
    alert("서버 연결 실패: " + err.message);
  }
});