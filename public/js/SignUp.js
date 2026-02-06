// document.getElementById("signBtn").addEventListener("click", async () => {
//   const nickname = document.getElementById("nickname").value.trim();
//   const password = document.getElementById("password").value.trim();
  
//   // 라디오 버튼에서 성별과 나이 가져오기
//   const genderRadio = document.querySelector('input[name="gender"]:checked');
//   const ageRadio = document.querySelector('input[name="age"]:checked');
  
//   const gender = genderRadio ? genderRadio.value : '';
//   const age = ageRadio ? ageRadio.value : '';

//   if (!nickname || !password) {
//     alert("닉네임과 비밀번호를 입력하세요.");
//     return;
//   }

//   if (!gender) {
//     alert("성별을 선택하세요.");
//     return;
//   }

//   if (!age) {
//     alert("나이를 선택하세요.");
//     return;
//   }

//   try {
//     console.log('회원가입 요청 전송:', { nickname, password, gender, age });
    
//     const res = await fetch("/api/signup", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ nickname, password, gender, age }),
//     });

//     console.log('회원가입 응답 상태:', res.status, res.statusText);

//     // 먼저 텍스트로 읽기
//     const text = await res.text();
//     console.log('회원가입 응답 텍스트:', text);

//     let data;
//     try {
//       data = JSON.parse(text);
//       console.log('회원가입 응답 데이터:', data);
//     } catch (jsonErr) {
//       console.error('JSON 파싱 실패:', jsonErr);
//       console.error('응답 텍스트:', text);
//       alert("서버 응답 오류: " + res.status + " " + res.statusText + "\n" + text);
//       return;
//     }

//     if (!res.ok) {
//       alert(data.error || "가입 실패");
//       return;
//     }

//     alert("가입 성공!");
//     location.href = "login.html";
//   } catch (err) {
//     console.error('회원가입 에러:', err);
//     alert("서버 연결 실패: " + err.message);
//   }
// });



// ✨ 여기를 반드시 수정!! 백엔드 주소를 넣어야 함
// 로컬 테스트 (코랩 → ngrok 안 쓸 때)
// const BACKEND_URL = "http://localhost:8000";

// ngrok 쓰면 이렇게(원하는 걸로 교체)
const BACKEND_URL = "https://absorbing-unpreclusively-eliana.ngrok-free.dev";

document.getElementById("signBtn").addEventListener("click", async () => {
  const nickname = document.getElementById("nickname").value.trim();
  const password = document.getElementById("password").value.trim();

  // 라디오 버튼에서 성별과 나이 가져오기
  const genderRadio = document.querySelector('input[name="gender"]:checked');
  const ageRadio = document.querySelector('input[name="age"]:checked');

  const gender = genderRadio ? genderRadio.value : '';
  const age = ageRadio ? ageRadio.value : '';

  if (!nickname || !password) {
    alert("닉네임과 비밀번호를 입력하세요.");
    return;
  }

  if (!gender) {
    alert("성별을 선택하세요.");
    return;
  }

  if (!age) {
    alert("나이를 선택하세요.");
    return;
  }

  try {
    console.log('회원가입 요청 전송:', { nickname, password, gender, age });

    // ⭐⭐⭐ 여기서 백엔드 URL을 명확하게 호출!
    const res = await fetch(`${BACKEND_URL}/api/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nickname, password, gender, age }),
    });

    console.log('회원가입 응답 상태:', res.status, res.statusText);

    const text = await res.text();
    console.log('회원가입 응답 텍스트:', text);

    let data;
    try {
      data = JSON.parse(text);
      console.log('회원가입 응답 데이터:', data);
    } catch (jsonErr) {
      console.error('JSON 파싱 실패:', jsonErr);
      console.error('응답 텍스트:', text);
      alert("서버 응답 오류: " + res.status + " " + res.statusText + "\n" + text);
      return;
    }

    if (!res.ok) {
      alert(data.detail || "가입 실패");
      return;
    }

    alert("가입 성공!");
    location.href = "login.html";

  } catch (err) {
    console.error('회원가입 에러:', err);
    alert("서버 연결 실패: " + err.message);
  }
});
