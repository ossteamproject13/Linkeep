const teen = { id: 'teen', label: '청소년 공공정보' }
const youth = {
    id: 'youth',
    label: '청년정책',
    provider: '온통청년',
    portal: 'https://www.youthcenter.go.kr/youthPolicy/ythPlcyTotalSearch',
}
const welfare = {
    id: 'welfare',
    label: '복지서비스',
    provider: '복지로',
    portal: 'https://www.bokjiro.go.kr/ssis-tbu/twataa/wlfareInfo/moveTWAT52000M.do',
}

export function publicInfoSource(age) {
    if (age < 19) return teen
    if (age <= 34) return youth
    return welfare
}
