// 연령대는 청소년(19세 미만) · 청년(19~34세) · 장년(35세 이상) 세 가지로 나눈다.
const teen = { id: 'teen', heading: '청소년을 위한 진로 정보', provider: '커리어넷' }
const youth = { id: 'youth', heading: '청년을 위한 소식', provider: '온통청년' }
// 복지서비스 목록의 생애주기(lifeArray) 중 장년에 해당하는 값
const adult = { id: 'adult', heading: '장년을 위한 복지 소식', provider: '복지로', stages: ['중장년', '노년'] }

export function publicInfoSource(age) {
    if (age < 19) return teen
    if (age <= 34) return youth
    return adult
}
