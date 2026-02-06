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
    
    const res = await fetch("/api/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nickname, password, gender, age }),
    });

    console.log('회원가입 응답 상태:', res.status, res.statusText);

    let data;
    try {
      data = await res.json();
      console.log('회원가입 응답 데이터:', data);
    } catch (jsonErr) {
      console.error('JSON 파싱 실패:', jsonErr);
      const text = await res.text();
      console.error('응답 텍스트:', text);
      alert("서버 응답 오류: " + res.status + " " + res.statusText);
      return;
    }

    if (!res.ok) {
      alert(data.error || "가입 실패");
      return;
    }

    alert("가입 성공!");
    location.href = "login.html";
  } catch (err) {
    console.error('회원가입 에러:', err);
    alert("서버 연결 실패: " + err.message);
  }
});

