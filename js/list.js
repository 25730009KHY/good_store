/* =========================================
   list.js - 가게 찾기 페이지
   필터(시도·시군구·업종·검색어) → 정렬 → 10곳씩 나눠서 출력
   ========================================= */

var PER_PAGE = 10;  // 한 페이지에 보여줄 가게 수
var currentPage = 1;

var sidoEl = document.getElementById('sido');
var sigunguEl = document.getElementById('sigungu');
var categoryEl = document.getElementById('category');
var sortEl = document.getElementById('sort');
var keywordEl = document.getElementById('keyword');

// 1. 선택 상자 채우기
uniqueValues('sido').forEach(function (sido) {
  sidoEl.innerHTML += '<option value="' + sido + '">' + sido + '</option>';
});
uniqueValues('category').forEach(function (category) {
  categoryEl.innerHTML += '<option value="' + category + '">' + category + '</option>';
});

// 시도를 바꾸면 그 시도에 있는 시군구만 다시 채우기
function fillSigungu() {
  sigunguEl.innerHTML = '<option value="">시군구 전체</option>';
  var list = [];
  STORES.forEach(function (store) {
    if (store.sido === sidoEl.value && list.indexOf(store.sigungu) === -1) {
      list.push(store.sigungu);
    }
  });
  list.sort().forEach(function (sigungu) {
    sigunguEl.innerHTML += '<option value="' + sigungu + '">' + sigungu + '</option>';
  });
}

// 2. 메인 페이지에서 넘어온 값(?sido=..&category=..&q=..) 적용
sidoEl.value = getParam('sido');
fillSigungu();
categoryEl.value = getParam('category');
keywordEl.value = getParam('q');

// 3. 조건에 맞는 가게만 골라서 정렬하기
function getFilteredStores() {
  var keyword = keywordEl.value.trim();

  var result = STORES.filter(function (store) {
    if (sidoEl.value && store.sido !== sidoEl.value) return false;
    if (sigunguEl.value && store.sigungu !== sigunguEl.value) return false;
    if (categoryEl.value && store.category !== categoryEl.value) return false;
    if (keyword) {
      // 가게 이름 + 메뉴 이름을 한 문장으로 합쳐서 검색어가 있는지 확인
      var text = store.name + ' ' + store.items.map(function (item) { return item.name; }).join(' ');
      if (text.indexOf(keyword) === -1) return false;
    }
    return true;
  });

  if (sortEl.value === 'price') {
    result.sort(function (a, b) { return getMinPrice(a) - getMinPrice(b); });
  } else {
    result.sort(function (a, b) { return a.name.localeCompare(b.name, 'ko'); });
  }
  return result;
}

// 4. 화면에 그리기
function render() {
  var stores = getFilteredStores();
  var listEl = document.getElementById('store-list');
  document.getElementById('count').textContent = stores.length;

  // 결과가 없을 때 안내
  if (stores.length === 0) {
    listEl.innerHTML =
      '<div class="empty">' +
        '<p>조건에 맞는 가게가 없습니다.<br>다른 업종이나 인근 지역을 선택해 보세요.</p>' +
        '<button class="btn btn-line" id="reset-btn">업종·검색어 초기화</button>' +
      '</div>';
    document.getElementById('pagination').innerHTML = '';
    document.getElementById('reset-btn').addEventListener('click', function () {
      categoryEl.value = '';
      sigunguEl.value = '';
      keywordEl.value = '';
      currentPage = 1;
      render();
    });
    return;
  }

  // 현재 페이지에 해당하는 10곳만 자르기
  var start = (currentPage - 1) * PER_PAGE;
  var pageStores = stores.slice(start, start + PER_PAGE);
  listEl.innerHTML = pageStores.map(makeStoreCard).join('');

  renderPagination(Math.ceil(stores.length / PER_PAGE));
}

// 5. 페이지 번호 버튼 (현재 페이지 앞뒤로 최대 10개)
function renderPagination(totalPages) {
  var el = document.getElementById('pagination');
  el.innerHTML = '';
  if (totalPages <= 1) return;

  var first = Math.max(1, currentPage - 4);
  var last = Math.min(totalPages, first + 9);
  for (var i = first; i <= last; i++) {
    var btn = document.createElement('button');
    btn.textContent = i;
    if (i === currentPage) btn.className = 'current';
    btn.addEventListener('click', function () {
      currentPage = Number(this.textContent);
      render();
      window.scrollTo(0, 0);
    });
    el.appendChild(btn);
  }
}

// 6. 조건이 바뀔 때마다 1페이지부터 다시 그리기
function onChange() {
  currentPage = 1;
  render();
}
sidoEl.addEventListener('change', function () {
  fillSigungu();
  onChange();
});
sigunguEl.addEventListener('change', onChange);
categoryEl.addEventListener('change', onChange);
sortEl.addEventListener('change', onChange);
keywordEl.addEventListener('input', onChange);

render();
