from flask import Flask, request, jsonify
from sum import sum


app = Flask(__name__)

@app.route('/sum', methods=['GET'])
# 사용자가 웹 브라우저를 통해 /sum이라는 URL 경로에 GET 요청을 보내면, calculate_sum 함수가 호출됩니다.
def calculate_sum():
    a = request.args.get('a', type=int)
    # HTTP 요청의 쿼리 스트링에서 'a'라는 키에 해당하는 값을 추출합니다. http://127.0.0.1/sum?a=10&b=20과 같은 URL로 요청을 보냈다면, 'a' 키에 해당하는 값은 10입니다.
    # get 메소드는 문자열 값을 반환합니다. 여기서 type=int는 추출된 값을 정수형으로 변환하도록 지시합니다. 만약 'a'에 해당하는 값이 없거나 정수로 변환할 수 없는 경우, a는 None이 됩니다.

    b = request.args.get('b', type=int)

    # a 또는 b의 값이 제공되지 않으면 오류 메시지와 함께 HTTP 상태 코드 400을 반환합니다.
    if a is None or b is None:
        return jsonify({"error": "Missing parameters"}), 400

    # sum 함수(다른 파일에서 정의됨)를 사용하여 입력된 두 값의 합계를 계산합니다.
    # 계산 결과는 JSON 형식으로 클라이언트에게 반환됩니다.
    result = sum(a, b)
    return jsonify({"result": result})

if __name__ == '__main__':
    app.run(debug=True)