"""
착한가격업소 CSV → data/stores.js 변환 프로그램

사용 방법
  1. 공공데이터포털(data.go.kr)에서 「행정안전부_착한가격업소 현황」 CSV 파일을 내려받는다.
  2. 내려받은 파일을 이 파일(convert.py)과 같은 폴더에 둔다.
  3. 터미널에서 실행:  python convert.py 내려받은파일.csv 2026-12-01
     (마지막 값은 데이터 기준일. 포털 페이지에 적힌 '수정일'을 넣으면 된다)
  4. data/stores.js 가 새 데이터로 바뀐다.

열(컬럼) 이름이 파일마다 조금씩 달라서, 아래 CANDIDATES 에 적힌 이름들 중
들어 있는 것을 자동으로 찾는다. 못 찾으면 파일의 열 이름을 화면에 보여준다.
"""

import csv
import json
import re
import sys

# 데이터 항목별로 찾아볼 열 이름 후보 (앞에 있을수록 먼저 찾음)
CANDIDATES = {
    "name": ["업소명", "상호명", "상호", "업체명"],
    "category": ["업종", "분류", "업태"],
    "address": ["도로명주소", "주소", "소재지"],
    "phone": ["연락처", "전화번호", "전화"],
    "sido": ["시도", "시·도"],
    "sigungu": ["시군구", "시군", "시·군·구"],
}


def read_csv(path):
    """공공데이터 CSV 는 CP949(EUC-KR)인 경우가 많아서 두 가지 인코딩을 차례로 시도"""
    for encoding in ["utf-8-sig", "cp949"]:
        try:
            with open(path, encoding=encoding, newline="") as f:
                return list(csv.DictReader(f))
        except UnicodeDecodeError:
            continue
    sys.exit("파일 인코딩을 읽을 수 없습니다. 엑셀에서 'CSV UTF-8' 형식으로 다시 저장해 보세요.")


def find_column(headers, names):
    """열 이름 후보 중 실제 파일에 있는 열을 찾기 (정확히 같은 이름 → 포함된 이름 순서)"""
    for name in names:
        for h in headers:
            if h.strip() == name:
                return h
    for name in names:
        for h in headers:
            if name in h:
                return h
    return None


def find_menu_columns(headers):
    """'메뉴1'·'가격1' 처럼 번호가 붙은 품목·가격 열 짝을 찾기"""
    pairs = []
    for h in headers:
        m = re.match(r"^\s*(메뉴|품목|대표품목)\s*(\d*)\s*$", h)
        if not m:
            continue
        num = m.group(2)
        for price_name in ["가격" + num, "금액" + num, "가격 " + num]:
            if price_name in headers:
                pairs.append((h, price_name))
                break
    return pairs


def to_number(text):
    """'8,000원' → 8000"""
    digits = re.sub(r"[^0-9]", "", text or "")
    return int(digits) if digits else 0


def main():
    if len(sys.argv) < 2:
        sys.exit("사용법: python convert.py 파일이름.csv [기준일]")

    rows = read_csv(sys.argv[1])
    updated = sys.argv[2] if len(sys.argv) > 2 else "기준일 미입력"
    if not rows:
        sys.exit("CSV 파일에 데이터가 없습니다.")

    headers = list(rows[0].keys())
    cols = {key: find_column(headers, names) for key, names in CANDIDATES.items()}
    menu_pairs = find_menu_columns(headers)

    print("찾은 열:", cols)
    print("품목·가격 열:", menu_pairs)
    if not cols["name"] or not cols["address"]:
        print("\n업소명 또는 주소 열을 찾지 못했습니다. 파일의 열 이름은 다음과 같습니다:")
        print(headers)
        sys.exit("CANDIDATES 에 위 이름을 추가한 뒤 다시 실행하세요.")

    stores = []
    for i, row in enumerate(rows):
        name = (row.get(cols["name"]) or "").strip()
        address = (row.get(cols["address"]) or "").strip()
        if not name:
            continue

        # 시도·시군구 열이 없으면 주소 앞부분에서 가져오기 (예: "서울특별시 마포구 ...")
        parts = address.split()
        sido = (row.get(cols["sido"]) or "").strip() if cols["sido"] else ""
        sigungu = (row.get(cols["sigungu"]) or "").strip() if cols["sigungu"] else ""
        if not sido and len(parts) > 0:
            sido = parts[0]
        if not sigungu and len(parts) > 1:
            sigungu = parts[1]

        items = []
        for menu_col, price_col in menu_pairs:
            menu = (row.get(menu_col) or "").strip()
            if menu:
                items.append({"name": menu, "price": to_number(row.get(price_col))})

        stores.append({
            "id": str(i + 1),
            "name": name,
            "category": (row.get(cols["category"]) or "기타").strip() if cols["category"] else "기타",
            "sido": sido,
            "sigungu": sigungu,
            "address": address,
            "phone": (row.get(cols["phone"]) or "").strip() if cols["phone"] else "",
            "items": items,
        })

    data = {"updated": updated, "stores": stores}
    with open("data/stores.js", "w", encoding="utf-8") as f:
        f.write("/* convert.py 로 만든 파일입니다. 직접 고치지 마세요. */\n")
        f.write("window.STORE_DATA = ")
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")

    print(f"\n완료: 가게 {len(stores)}곳을 data/stores.js 에 저장했습니다.")


if __name__ == "__main__":
    main()
