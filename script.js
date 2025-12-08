// 헤더 숨김 - 비디오 중간 지나면
const pageWrapper = document.querySelector('.page-wrapper');
const header = document.querySelector('.site-header');
const videoSection = document.querySelector('.video-section');

// 스크롤 상단 고정 (top.mp4를 올릴 수 없도록)
pageWrapper.addEventListener('scroll', () => {
    // 스크롤이 음수가 되지 않도록 방지
    if (pageWrapper.scrollTop < 0) {
        pageWrapper.scrollTop = 0;
    }

    // 비디오 섹션의 높이
    const videoHeight = videoSection.offsetHeight;
    // 현재 스크롤 위치
    const scrollPosition = pageWrapper.scrollTop;
    // 비디오의 중간 지점
    const videoMiddle = videoHeight / 2;

    // 비디오 중간을 지나면 헤더 숨김
    if (scrollPosition > videoMiddle) {
        header.classList.add('hidden');
    } else {
        header.classList.remove('hidden');
    }
});

// overscroll 방지
pageWrapper.style.overscrollBehavior = 'none';

// 스크롤바 부드러운 표시/숨김 효과
let scrollbarTimeout;
const scrollbarStyle = document.createElement('style');
document.head.appendChild(scrollbarStyle);

// 초기 상태: 스크롤바 표시
scrollbarStyle.textContent = `
    .page-wrapper::-webkit-scrollbar-thumb {
        opacity: 1;
    }
`;

pageWrapper.addEventListener('scroll', () => {
    // 스크롤 시작 시 스크롤바 표시
    scrollbarStyle.textContent = `
        .page-wrapper::-webkit-scrollbar-thumb {
            opacity: 1;
        }
    `;

    // 기존 타이머 제거
    clearTimeout(scrollbarTimeout);

    // 스크롤 멈춘 후 1.5초 뒤 스크롤바 숨김
    scrollbarTimeout = setTimeout(() => {
        scrollbarStyle.textContent = `
            .page-wrapper::-webkit-scrollbar-thumb {
                opacity: 0.3;
            }
        `;
    }, 1500);
});

// ===== 폼 검증 및 제출 (공통 함수) =====
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyyZC8X_W6ELWUWamw8lU6qBnsv47fzjgZuSDnrjchXo28kS23RbXl_vc17Xa3m3TsT/exec';

function submitForm(formNum) {
    const suffix = formNum;
    const size = document.querySelector(`input[name="size${suffix}"]`).value.trim();
    const name = document.querySelector(`input[name="name${suffix}"]`).value.trim();
    const phone = document.querySelector(`input[name="phone${suffix}"]`).value.trim();
    const privacy = document.getElementById(`privacy${suffix}`).checked;
    const errorMessage = document.getElementById(`errorMessage${suffix}`);

    // 검증
    if (!size || !name || !phone || !privacy) {
        errorMessage.classList.add('show');
        return;
    }

    // 에러 메시지 숨기기
    errorMessage.classList.remove('show');

    // 폼 데이터 수집
    const formData = {
        retouch: document.querySelector(`input[name="retouch${suffix}"]:checked`).value,
        scar: document.querySelector(`input[name="scar${suffix}"]:checked`).value,
        color: document.querySelector(`input[name="color${suffix}"]:checked`).value,
        size: size,
        name: name,
        phone: phone,
        timestamp: new Date().toLocaleString('ko-KR')
    };

    // 전송
    fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
    })
    .then(() => {
        alert('이벤트 신청이 완료되었습니다!');
        // 폼 초기화
        document.querySelector(`input[name="size${suffix}"]`).value = '';
        document.querySelector(`input[name="name${suffix}"]`).value = '';
        document.querySelector(`input[name="phone${suffix}"]`).value = '';
        document.getElementById(`privacy${suffix}`).checked = false;
    })
    .catch(error => {
        alert('신청 중 오류가 발생했습니다. 다시 시도해주세요.');
        console.error('Error:', error);
    });
}

// 첫번째 폼 제출 버튼
document.getElementById('submitBtn1').addEventListener('click', () => submitForm(1));

// 두번째 폼 제출 버튼
document.getElementById('submitBtn2').addEventListener('click', () => submitForm(2));

// ===== 실시간 신청자 현황 (하드코딩) =====
// 랜덤 데이터 생성용
const names = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신', '권', '황', '안', '송', '류', '홍'];
const inquiries = ['문신제거', '문신제거', '문신제거', ''];
const statuses = ['waiting', 'waiting', 'complete', 'complete'];

// 현재 표시되는 데이터 (최대 10개)
let displayData = [];

// 오늘 날짜 포맷
function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// 랜덤 신청자 생성
function generateRandomApplicant() {
    return {
        date: getTodayDate(),
        name: names[Math.floor(Math.random() * names.length)],
        inquiry: inquiries[Math.floor(Math.random() * inquiries.length)],
        status: statuses[Math.floor(Math.random() * statuses.length)]
    };
}

// 신청자 목록 렌더링 (스크롤 효과 - 아래에서 위로)
function renderApplicantList(isNewAdded = false) {
    const listContainer = document.getElementById('applicantList');

    // inner wrapper가 없으면 생성
    let innerWrapper = listContainer.querySelector('.table-body-inner');
    if (!innerWrapper) {
        innerWrapper = document.createElement('div');
        innerWrapper.className = 'table-body-inner';
        listContainer.appendChild(innerWrapper);
    }

    // 새 항목 추가 시 스크롤 애니메이션
    if (isNewAdded && displayData.length > 8) {
        // 9개 표시 (새 항목 포함) 후 위로 스크롤
        renderList(9);

        // 약간의 딜레이 후 스크롤 애니메이션 시작
        requestAnimationFrame(() => {
            innerWrapper.classList.add('scrolling');
        });

        // 애니메이션 후 8개로 다시 렌더링
        setTimeout(() => {
            innerWrapper.classList.remove('scrolling');
            renderList(8);
        }, 500);
    } else {
        renderList(8);
    }

    function renderList(count) {
        innerWrapper.innerHTML = '';

        // 최근 count개 표시
        const visibleData = displayData.slice(-count);

        visibleData.forEach((item) => {
            const row = document.createElement('div');
            row.className = 'table-row';

            const statusClass = item.status === 'waiting' ? 'status-waiting' : 'status-complete';
            const statusText = item.status === 'waiting' ? '상담대기' : '상담완료';

            row.innerHTML = `
                <span>${item.date}</span>
                <span>${item.name} **</span>
                <span>${item.inquiry}</span>
                <span><span class="status-badge ${statusClass}">${statusText}</span></span>
            `;

            innerWrapper.appendChild(row);
        });
    }
}

// 새 신청자 추가 (맨 아래에 - 위로 올라오는 효과)
function addNewApplicant() {
    const newApplicant = generateRandomApplicant();

    // 맨 뒤에 추가 (아래에서 위로 올라오는 것처럼)
    displayData.push(newApplicant);

    // 최대 10개만 유지 (오래된 항목 맨 앞에서 제거)
    if (displayData.length > 10) {
        displayData.shift();
    }

    renderApplicantList(true);
}

// 초기 데이터 로드 (10개)
for (let i = 0; i < 10; i++) {
    displayData.push(generateRandomApplicant());
}
renderApplicantList();

// 3초마다 새 신청자 추가
setInterval(addNewApplicant, 3000);

// ===== 플로팅 메뉴 토글 =====
const floatingMenu = document.querySelector('.floating-menu');
const floatingToggle = document.getElementById('floatingToggle');
const floatingOverlay = document.getElementById('floatingOverlay');
const consultationModal = document.getElementById('consultationModal');

// 오버레이를 page-wrapper 영역에 맞추는 함수
function updateOverlayPosition() {
    const rect = pageWrapper.getBoundingClientRect();
    floatingOverlay.style.left = rect.left + 'px';
    floatingOverlay.style.top = rect.top + 'px';
    floatingOverlay.style.width = rect.width + 'px';
    floatingOverlay.style.height = rect.height + 'px';
    floatingOverlay.style.right = 'auto';
    floatingOverlay.style.bottom = 'auto';
}

// 모달을 page-wrapper 영역에 맞추는 함수
function updateModalPosition() {
    const rect = pageWrapper.getBoundingClientRect();
    consultationModal.style.left = rect.left + 'px';
    consultationModal.style.top = rect.top + 'px';
    consultationModal.style.width = rect.width + 'px';
    consultationModal.style.height = rect.height + 'px';
    consultationModal.style.right = 'auto';
    consultationModal.style.bottom = 'auto';
}

// 메인 버튼 클릭 시 토글
floatingToggle.addEventListener('click', () => {
    updateOverlayPosition();
    floatingMenu.classList.toggle('active');
    floatingOverlay.classList.toggle('active');
});

// 윈도우 리사이즈 시 오버레이/모달 위치 업데이트
window.addEventListener('resize', () => {
    if (floatingOverlay.classList.contains('active')) {
        updateOverlayPosition();
    }
    if (consultationModal.classList.contains('active')) {
        updateModalPosition();
    }
    const kakaoModalEl = document.getElementById('kakaoModal');
    if (kakaoModalEl && kakaoModalEl.classList.contains('active')) {
        const rect = pageWrapper.getBoundingClientRect();
        kakaoModalEl.style.left = rect.left + 'px';
        kakaoModalEl.style.top = rect.top + 'px';
        kakaoModalEl.style.width = rect.width + 'px';
        kakaoModalEl.style.height = rect.height + 'px';
    }
});

// 오버레이 클릭 시 닫기
floatingOverlay.addEventListener('click', () => {
    floatingMenu.classList.remove('active');
    floatingOverlay.classList.remove('active');
});

// 온라인상담 버튼 클릭 시 모달 열기
const onlineBtn = document.getElementById('onlineBtn');
const modalClose = document.getElementById('modalClose');

onlineBtn.addEventListener('click', (e) => {
    e.preventDefault();
    floatingMenu.classList.remove('active');
    floatingOverlay.classList.remove('active');
    updateModalPosition();
    consultationModal.classList.add('active');
});

// 모달 닫기 버튼
modalClose.addEventListener('click', () => {
    consultationModal.classList.remove('active');
});

// 모달 바깥 클릭 시 닫기
consultationModal.addEventListener('click', (e) => {
    if (e.target === consultationModal) {
        consultationModal.classList.remove('active');
    }
});

// 개인정보 동의 체크박스 상태에 따라 버튼 활성화/비활성화
const modalPrivacy = document.getElementById('modalPrivacy');
const modalSubmit = document.getElementById('modalSubmit');

modalPrivacy.addEventListener('change', () => {
    modalSubmit.disabled = !modalPrivacy.checked;
});

// ===== 모달 폼 제출 (구글 시트 연결) =====
document.getElementById('modalSubmit').addEventListener('click', () => {
    const name = document.getElementById('modalName').value.trim();
    const phone = document.getElementById('modalPhone').value.trim();
    const inquiry = document.getElementById('modalInquiry').value.trim();
    const privacy = document.getElementById('modalPrivacy').checked;
    const errorMessage = document.getElementById('modalError');

    // 검증
    if (!name || !phone || !privacy) {
        errorMessage.classList.add('show');
        return;
    }

    // 에러 메시지 숨기기
    errorMessage.classList.remove('show');

    // 폼 데이터 수집
    const formData = {
        name: name,
        phone: phone,
        inquiry: inquiry || '문신제거',
        source: '모달상담신청',
        timestamp: new Date().toLocaleString('ko-KR')
    };

    // 구글 시트로 전송
    fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
    })
    .then(() => {
        alert('상담 신청이 완료되었습니다!');
        // 폼 초기화
        document.getElementById('modalName').value = '';
        document.getElementById('modalPhone').value = '';
        document.getElementById('modalInquiry').value = '';
        document.getElementById('modalPrivacy').checked = false;
        // 버튼 다시 비활성화
        modalSubmit.disabled = true;
        // 모달 닫기
        consultationModal.classList.remove('active');
    })
    .catch(error => {
        alert('신청 중 오류가 발생했습니다. 다시 시도해주세요.');
        console.error('Error:', error);
    });
});

// ===== 카카오톡 채널 모달 =====
const kakaoModal = document.getElementById('kakaoModal');
const kakaoModalClose = document.getElementById('kakaoModalClose');
const kakaoBtn = document.getElementById('kakaoBtn');
const landingKakaoBtn = document.getElementById('landingKakaoBtn');

// 카카오 모달을 page-wrapper 영역에 맞추는 함수
function updateKakaoModalPosition() {
    const rect = pageWrapper.getBoundingClientRect();
    kakaoModal.style.left = rect.left + 'px';
    kakaoModal.style.top = rect.top + 'px';
    kakaoModal.style.width = rect.width + 'px';
    kakaoModal.style.height = rect.height + 'px';
    kakaoModal.style.right = 'auto';
    kakaoModal.style.bottom = 'auto';
}

// plus_icon06.png 클릭 시 카카오 모달 열기
kakaoBtn.addEventListener('click', (e) => {
    e.preventDefault();
    floatingMenu.classList.remove('active');
    floatingOverlay.classList.remove('active');
    updateKakaoModalPosition();
    kakaoModal.classList.add('active');
});

// landing_if04.png 클릭 시 카카오 모달 열기
if (landingKakaoBtn) {
    landingKakaoBtn.addEventListener('click', () => {
        updateKakaoModalPosition();
        kakaoModal.classList.add('active');
    });
}

// 카카오 모달 닫기 버튼
kakaoModalClose.addEventListener('click', () => {
    kakaoModal.classList.remove('active');
});

// 카카오 모달 바깥 클릭 시 닫기
kakaoModal.addEventListener('click', (e) => {
    if (e.target === kakaoModal) {
        kakaoModal.classList.remove('active');
    }
});

// ===== 네이버 톡톡 모달 =====
const naverModal = document.getElementById('naverModal');
const naverModalClose = document.getElementById('naverModalClose');
const landingNaverBtn = document.getElementById('landingNaverBtn');

// 네이버 모달을 page-wrapper 영역에 맞추는 함수
function updateNaverModalPosition() {
    const rect = pageWrapper.getBoundingClientRect();
    naverModal.style.left = rect.left + 'px';
    naverModal.style.top = rect.top + 'px';
    naverModal.style.width = rect.width + 'px';
    naverModal.style.height = rect.height + 'px';
    naverModal.style.right = 'auto';
    naverModal.style.bottom = 'auto';
}

// landing_if05.png 클릭 시 네이버 모달 열기
if (landingNaverBtn) {
    landingNaverBtn.addEventListener('click', () => {
        updateNaverModalPosition();
        naverModal.classList.add('active');
    });
}

// 네이버 모달 닫기 버튼
naverModalClose.addEventListener('click', () => {
    naverModal.classList.remove('active');
});

// 네이버 모달 바깥 클릭 시 닫기
naverModal.addEventListener('click', (e) => {
    if (e.target === naverModal) {
        naverModal.classList.remove('active');
    }
});
