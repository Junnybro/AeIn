// server.js
const express = require('express');
const http = require('http');
const path = require('path');
const cors = require('cors');
const fs = require('fs');
const { createProxyMiddleware } = require('http-proxy-middleware');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Vite dev server 설정 (먼저 정의)
const VITE_DEV_PORT = 5000;
const VITE_DEV_URL = `http://localhost:${VITE_DEV_PORT}`;

// 빌드 모드 확인 (dist 폴더 존재 여부)
const DIST_DIR = path.join(__dirname, 'dist');
const IS_BUILD_MODE = fs.existsSync(DIST_DIR) && fs.existsSync(path.join(DIST_DIR, 'index.html'));

// --- 메모리 기반 사용자 저장 (서버 재시작 시 초기화됨) ---
const users = {};

// ============================================
// API 라우트는 반드시 프록시 설정보다 먼저 정의
// ============================================

// --- Mock API: signup ---
app.post('/api/signup', (req, res, next) => {
  try {
    console.log('회원가입 요청 받음:', req.body);
    console.log('Content-Type:', req.get('Content-Type'));
    console.log('Request method:', req.method);
    console.log('Request path:', req.path);
    
    const { nickname, password, age, gender } = req.body;
    
    // 빈 객체 체크
    if (!req.body || Object.keys(req.body).length === 0) {
      console.log('회원가입 실패: 요청 본문이 비어있음');
      return res.status(400).json({ ok: false, error: '요청 데이터가 없습니다.' });
    }
    
    if (!nickname || !password) {
      console.log('회원가입 실패: 닉네임 또는 비밀번호 없음');
      return res.status(400).json({ ok: false, error: 'nickname and password required' });
    }
    
    if (users[nickname]) {
      console.log('회원가입 실패: 이미 존재하는 닉네임:', nickname);
      return res.status(409).json({ ok: false, error: '이미 존재하는 별명입니다' });
    }

    // store minimal info (메모리에만 저장)
    users[nickname] = { password, age: age || '', gender: gender || '' };
    
    console.log('회원가입 성공:', nickname);
    console.log('현재 사용자 목록:', Object.keys(users));
    return res.json({ ok: true, message: '가입 성공', user: { nickname } });
  } catch (error) {
    console.error('회원가입 처리 중 오류:', error);
    console.error('Error stack:', error.stack);
    return res.status(500).json({ ok: false, error: '서버 오류가 발생했습니다.' });
  }
});

// --- Mock API: login ---
app.post('/api/login', (req, res) => {
  try {
    console.log('로그인 요청 받음:', req.body);
    const { nickname, password } = req.body;
    
    if (!nickname || !password) {
      console.log('로그인 실패: 닉네임 또는 비밀번호 없음');
      return res.status(400).json({ ok: false, error: 'nickname and password required' });
    }
    
    const user = users[nickname];
    
    if (!user || user.password !== password) {
      console.log('로그인 실패: 인증 실패');
      return res.status(401).json({ ok: false, error: '인증 실패' });
    }
    
    // for demo, return simple success and a mock token (not real JWT)
    const token = 'mock-token-' + Date.now();
    console.log('로그인 성공:', nickname);
    return res.json({ ok: true, token, user: { nickname, gender: user.gender } });
  } catch (error) {
    console.error('로그인 처리 중 오류:', error);
    return res.status(500).json({ ok: false, error: '서버 오류가 발생했습니다.' });
  }
});

// --- Mock API: logout ---
app.post('/api/logout', (req, res) => {
  try {
    console.log('로그아웃 요청 받음');
    // 클라이언트 측에서 localStorage를 제거하므로 서버에서는 성공만 반환
    return res.json({ ok: true, message: '로그아웃 성공' });
  } catch (error) {
    console.error('로그아웃 처리 중 오류:', error);
    return res.status(500).json({ ok: false, error: '서버 오류가 발생했습니다.' });
  }
});

// --- API: 초기화 (서버 시작 시 로그아웃 상태로 설정) ---
app.post('/api/reset-session', (req, res) => {
  try {
    console.log('세션 초기화 요청 받음');
    // 서버 측에서는 성공만 반환, 실제 초기화는 클라이언트에서 처리
    return res.json({ ok: true, message: '세션 초기화 완료' });
  } catch (error) {
    console.error('세션 초기화 처리 중 오류:', error);
    return res.status(500).json({ ok: false, error: '서버 오류가 발생했습니다.' });
  }
});

// ============================================
// 정적 파일 및 페이지 서빙
// ============================================

// 루트 경로는 가장 먼저 처리하여 프록시로 가지 않도록 함
app.get('/', (req, res) => {
  // 루트 경로는 무조건 로그인 페이지로 리다이렉트
  res.redirect('/login.html');
});

// 로그인/회원가입 페이지는 Express 서버가 직접 서빙
app.get('/login.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/SignUp.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'SignUp.html'));
});

// CSS와 JS 파일은 정적 파일로 서빙
app.use('/css', express.static(path.join(__dirname, 'public', 'css')));
app.use('/js', express.static(path.join(__dirname, 'public', 'js')));

// Core와 Resources는 정적 파일로 직접 서빙 (vite dev 서버가 없어도 작동)
app.use('/Core', express.static(path.join(__dirname, 'public', 'Core')));
app.use('/Resources', express.static(path.join(__dirname, 'public', 'Resources')));

// vite dev 서버가 실행 중인지 확인하는 함수
function checkViteServer(callback) {
  const httpClient = require('http');
  const url = require('url');
  const parsedUrl = url.parse(VITE_DEV_URL);
  
  const req = httpClient.get({
    hostname: parsedUrl.hostname,
    port: parsedUrl.port || 5000,
    path: '/',
    timeout: 1000
  }, (res) => {
    callback(true);
    res.destroy();
  });
  
  req.on('error', () => {
    callback(false);
  });
  
  req.on('timeout', () => {
    req.destroy();
    callback(false);
  });
}

// ============================================
// Vite dev 서버로 프록시할 경로들 (TypeScript 모듈 등)
// API 경로는 제외하고 프록시 설정
// ============================================

// 프록시 필터: /api 경로는 제외
const proxyFilter = (pathname, req) => {
  // API 요청은 프록시하지 않음
  if (pathname && pathname.startsWith('/api')) {
    return false;
  }
  return true;
};

// vite dev 서버로 프록시할 경로들 (개발 모드에서만)
if (!IS_BUILD_MODE) {
  app.use('/src', createProxyMiddleware({
    target: VITE_DEV_URL,
    changeOrigin: true,
    ws: true,
    logLevel: 'silent',
    filter: proxyFilter,
    onProxyReq: (proxyReq, req, res) => {
      // API 요청이 아닌 경우에만 프록시
      if (req.path && req.path.startsWith('/api')) {
        res.status(404).send('Not found');
        return;
      }
    },
    onError: (err, req, res) => {
      if (!req.path || !req.path.startsWith('/api')) {
        console.error('Vite 프록시 오류 (/src):', err.message);
        res.status(503).send('Vite dev server is not running. Please run: npm run start:vite');
      }
    }
  }));

  app.use('/Framework', createProxyMiddleware({
    target: VITE_DEV_URL,
    changeOrigin: true,
    ws: true,
    logLevel: 'silent',
    filter: proxyFilter,
    onError: (err, req, res) => {
      if (!req.path || !req.path.startsWith('/api')) {
        console.error('Vite 프록시 오류 (/Framework):', err.message);
        res.status(503).send('Vite dev server is not running. Please run: npm run start:vite');
      }
    }
  }));

  app.use('/@vite/client', createProxyMiddleware({
    target: VITE_DEV_URL,
    changeOrigin: true,
    ws: true,
    logLevel: 'silent',
    filter: proxyFilter
  }));

  app.use('/node_modules', createProxyMiddleware({
    target: VITE_DEV_URL,
    changeOrigin: true,
    ws: true,
    logLevel: 'silent',
    filter: proxyFilter
  }));
}

// Serve index.html from root (for Live2D character model)
if (IS_BUILD_MODE) {
  // 빌드 모드: dist 폴더에서 직접 서빙
  app.use(express.static(DIST_DIR));
  app.get('/index.html', (req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
} else {
  // 개발 모드: vite dev 서버로 프록시
  app.get('/index.html', createProxyMiddleware({
    target: VITE_DEV_URL,
    changeOrigin: true,
    ws: true,
    logLevel: 'silent',
    filter: proxyFilter,
    onProxyRes: (proxyRes, req, res) => {
      // 재로그인 시에도 정상 작동하도록 캐시 완전히 방지
      delete proxyRes.headers['cache-control'];
      delete proxyRes.headers['etag'];
      delete proxyRes.headers['last-modified'];
      proxyRes.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate, max-age=0';
      proxyRes.headers['Pragma'] = 'no-cache';
      proxyRes.headers['Expires'] = '0';
    },
    onError: (err, req, res) => {
      console.error('Vite 프록시 오류 (/index.html):', err.message);
      // vite dev 서버가 없으면 로컬 파일 서빙으로 폴백
      res.sendFile(path.join(__dirname, 'index.html'));
    }
  }));
}


// --- Socket.io for simple chat ---
io.on('connection', (socket) => {
  console.log('socket connected:', socket.id);

  // nickname join event
  socket.on('join', (nick) => {
    socket.data.nickname = nick || '익명';
    socket.join('global');
    io.to('global').emit('system', `${socket.data.nickname} 님이 입장했습니다.`);
  });

  socket.on('message', (msg) => {
    const payload = {
      nickname: socket.data.nickname || '익명',
      text: msg,
      ts: Date.now()
    };
    io.to('global').emit('message', payload);
  });

  socket.on('disconnect', () => {
    if (socket.data.nickname) {
      io.to('global').emit('system', `${socket.data.nickname} 님이 나갔습니다.`);
    }
    console.log('socket disconnected:', socket.id);
  });
});

// Start server
const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  const url = `http://localhost:${PORT}/login.html`;
  console.log('='.repeat(50));
  console.log(`Express 서버가 실행되었습니다! (포트 ${PORT})`);
  
  if (IS_BUILD_MODE) {
    console.log(`📦 빌드 모드: dist 폴더에서 파일을 서빙합니다.`);
  } else {
    console.log(`🔧 개발 모드: Vite dev 서버를 사용합니다.`);
  }
  
  console.log(`주소: ${url}`);
  console.log(`브라우저에서 위 주소를 입력해주세요.`);
  console.log('');
  console.log(url);
  
  // vite dev 서버 상태 확인 (개발 모드에서만)
  if (!IS_BUILD_MODE) {
    setTimeout(() => {
      checkViteServer((isRunning) => {
        if (isRunning) {
          console.log(`✅ Vite dev 서버가 실행 중입니다 (포트 ${VITE_DEV_PORT})`);
          console.log(`   캐릭터 모델창이 정상적으로 작동합니다.`);
        } else {
          console.log(`⚠️  Vite dev 서버가 아직 시작 중이거나 실행되지 않았습니다.`);
          console.log(`   잠시 후 자동으로 시작됩니다...`);
        }
      });
    }, 2000); // 2초 후 확인 (vite 서버 시작 시간 고려)
  }
  
  console.log('='.repeat(50));
});

// 에러 핸들링
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`포트 ${PORT}가 이미 사용 중입니다.`);
    console.error('다른 포트를 사용하거나 기존 프로세스를 종료해주세요.');
  } else {
    console.error('서버 에러:', err);
  }
  process.exit(1);
});

