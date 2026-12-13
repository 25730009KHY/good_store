/* =========================================
   common.js - 모든 페이지에서 같이 쓰는 함수
   (data/stores.js 다음에 불러와야 함)
   ========================================= */

// data/stores.js 에 들어 있는 데이터 꺼내기
var STORES = window.STORE_DATA.stores;     // 가게 배열
var DATA_DATE = window.STORE_DATA.updated; // 데이터 기준일

// 가게 하나의 가장 싼 가격 구하기 (가격순 정렬에 사용)
// 가격 정보가 없는 가게는 Infinity(무한대)를 돌려줘서 목록 맨 뒤로 보냄
function getMinPrice(store) {
  var min = Infinity;
  for (var i = 0; i < store.items.length; i++) {
    var price = store.items[i].price;
    if (price > 0 && price < min) min = price;
  }
  return min;
}

// 숫자를 "8,000원" 형태로 바꾸기
function formatPrice(price) {
  if (!price) return '가격 정보 없음';
  return price.toLocaleString('ko-KR') + '원';
}

// id 로 가게 찾기
function findStore(id) {
  for (var i = 0; i < STORES.length; i++) {
    if (STORES[i].id === id) return STORES[i];
  }
  return null;
}

// 배열에서 중복 없이 값 모으기 (시도 목록, 업종 목록 만들 때 사용)
function uniqueValues(key) {
  var result = [];
  STORES.forEach(function (store) {
    if (store[key] && result.indexOf(store[key]) === -1) result.push(store[key]);
  });
  return result.sort();
}

// 주소창의 ?sido=서울특별시 같은 값 읽기
function getParam(name) {
  return new URLSearchParams(location.search).get(name) || '';
}

// 카카오맵 검색 링크 만들기
function kakaoMapLink(store) {
  return 'https://map.kakao.com/link/search/' + encodeURIComponent(store.address);
}

/* ---------- 즐겨찾기 (localStorage) ---------- */
var FAV_KEY = 'goodStoreFavorites';

function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(FAV_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveFavorites(list) {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(list));
  } catch (e) {
    alert('이 브라우저에서는 즐겨찾기를 저장할 수 없습니다.');
  }
}

function isFavorite(id) {
  return getFavorites().indexOf(id) !== -1;
}

// 즐겨찾기에 있으면 빼고, 없으면 넣기
function toggleFavorite(id) {
  var list = getFavorites();
  var index = list.indexOf(id);
  if (index === -1) list.push(id);
  else list.splice(index, 1);
  saveFavorites(list);
}

/* ---------- 가게 카드 HTML 만들기 (목록·즐겨찾기 공통) ---------- */
function makeStoreCard(store) {
  // 목록에는 가장 싼 품목을 보여줌 (가격순 정렬 기준과 같게)
  var cheapest = null;
  store.items.forEach(function (item) {
    if (item.price > 0 && (!cheapest || item.price < cheapest.price)) cheapest = item;
  });
  var priceText = cheapest ? cheapest.name + ' ' + formatPrice(cheapest.price) : '가격 정보 없음';
  return (
    '<a class="store-card" href="detail.html?id=' + store.id + '">' +
      '<div>' +
        '<p class="name">' + store.name + '</p>' +
        '<p class="meta"><span class="tag">' + store.category + '</span>' + store.address + '</p>' +
      '</div>' +
      '<p class="price">' + priceText + '</p>' +
    '</a>'
  );
}

/* ---------- 모든 페이지 공통 동작 ---------- */
document.addEventListener('DOMContentLoaded', function () {
  // 모바일 메뉴 열고 닫기
  var menuBtn = document.querySelector('.menu-btn');
  var gnb = document.querySelector('.gnb');
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      gnb.classList.toggle('open');
    });
  }

  // 푸터에 데이터 기준일 표시
  var dateEl = document.getElementById('data-date');
  if (dateEl) dateEl.textContent = DATA_DATE;
});
