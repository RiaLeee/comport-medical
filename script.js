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
