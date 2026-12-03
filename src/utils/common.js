import { toast } from 'react-hot-toast'
import { CODE_KEY, isUsableAccessCode, clearAuthSession } from '@/utils/authSession'

// 테마 값(auto/default/dark)에 맞게 html에 dark 클래스를 붙이거나 뗌. 어두운 화면이면 true를 돌려줌
export function applyTheme(theme) {
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const dark = theme === 'dark' || (theme === 'auto' && systemDark)
    document.documentElement.classList.toggle('dark', dark)
    return dark
}

export function extractDomainName(url = '') {
    if (!url) return;

    try {
        let domain = new URL(url)
        return domain.hostname
    } catch (error) {
        return
    }
}

export function isValidDomainName(string) {
    const regexp = /^[a-z0-9]+([\-\.]{1}[a-z0-9]+)*\.[a-z]{2,6}$/i

    return regexp.test(string)
}

export function isValidHttpUrl(string) {
    const regexp = /^(?:(?:(?:https?|ftp):)?\/\/)(?:\S+(?::\S*)?@)?(?:(?!(?:10|127)(?:\.\d{1,3}){3})(?!(?:169\.254|192\.168)(?:\.\d{1,3}){2})(?!172\.(?:1[6-9]|2\d|3[0-1])(?:\.\d{1,3}){2})(?:[1-9]\d?|1\d\d|2[01]\d|22[0-3])(?:\.(?:1?\d{1,2}|2[0-4]\d|25[0-5])){2}(?:\.(?:[1-9]\d?|1\d\d|2[0-4]\d|25[0-4]))|(?:(?:[a-z\u00a1-\uffff0-9]-*)*[a-z\u00a1-\uffff0-9]+)(?:\.(?:[a-z\u00a1-\uffff0-9]-*)*[a-z\u00a1-\uffff0-9]+)*(?:\.(?:[a-z\u00a1-\uffff]{2,})))(?::\d{2,5})?(?:[/?#]\S*)?$/i

    return regexp.test(string)
}

export function readStoredLinks() {
    try {
        const links = JSON.parse(localStorage.getItem('links') || '[]')

        if (!Array.isArray(links)) return []

        return links.filter(link =>
            link && typeof link.id === 'string' && typeof link.url === 'string' &&
            (link.title == null || typeof link.title === 'string') &&
            (link.summary == null || typeof link.summary === 'string') &&
            (link.tag == null || typeof link.tag === 'string')
        )
    } catch (error) {
        return []
    }
}

export const fetchUrlMetadata = async (url, linkId = null) => {
    const href = url.href ?? String(url)
    const isUpdating = linkId !== null
    const code = sessionStorage.getItem(CODE_KEY)

    if (!isUsableAccessCode(code)) {
        clearAuthSession()
        toast.error('로그인이 만료되었습니다. 다시 로그인해 주세요.')
        return null
    }

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 10000)
    let data

    try {
        // 로그인할 때 받은 접근 코드를 함께 보낸다
        const params = new URLSearchParams({ url: href })
        const response = await fetch('/api/analyze?' + params, {
            signal: controller.signal,
            headers: { Authorization: `Bearer ${code}` },
        })

        if (response.status === 401) throw new Error('Unauthorized')
        if (!response.ok) throw new Error('Metadata request failed')

        data = await response.json()

        if (typeof data?.title !== 'string' || !data.title.trim()) {
            throw new Error('Invalid metadata response')
        }

        // 제목은 받았지만 AI 요약이 실패한 경우
        if (typeof data?.summary !== 'string') {
            toast.error(isUpdating
                ? '요약을 만들지 못했습니다. 제목과 주소만 업데이트합니다.'
                : '요약을 만들지 못했습니다. 제목만 저장합니다.')
        }
    } catch (error) {
        data = undefined
        if (error.message === 'Unauthorized') {
            clearAuthSession()
            toast.error('로그인이 만료되었습니다. 다시 로그인해 주세요.')
            return null
        } else if (isUpdating) {
            toast.error('업데이트 정보를 불러오지 못했습니다. 기존 북마크를 유지합니다.')
        } else {
            toast.error('Could not load the title. Saving the URL instead.')
        }

        if (isUpdating) return null
    } finally {
        clearTimeout(timeout)
    }

    const linksArray = readStoredLinks()
    const linkMetaData = {
        title: typeof data?.title === 'string' && data.title.trim() ? data.title : href,
        url: href,
        // AI 요약과 태그 (AI가 실패하면 저장하지 않음)
        summary: typeof data?.summary === 'string' ? data.summary : undefined,
        tag: typeof data?.tag === 'string' ? data.tag : undefined,
    }

    if (isUpdating) {
        const index = linksArray.findIndex(link => link.id === linkId)

        if (index === -1) {
            toast.error('업데이트할 북마크가 더 이상 존재하지 않습니다.')
            return null
        }

        if (linksArray.some(link => link.id !== linkId && link.url === href)) {
            toast.error('이미 저장된 주소입니다. 다른 URL을 입력해 주세요.')
            return null
        }

        // 같은 카드의 ID와 저장 순서는 유지하고 새로 조회한 정보만 교체한다.
        linksArray[index] = { ...linksArray[index], ...linkMetaData }
        localStorage.setItem('links', JSON.stringify(linksArray))
        return linksArray
    }

    // The request can finish after another save or import added this URL.
    if (!linksArray.some(link => link.url === href)) {
        linksArray.push({
            id: Math.random().toString(36).slice(2, 10),
            ...linkMetaData,
            timestamp: Math.floor(Date.now() / 1000),
        })
        localStorage.setItem('links', JSON.stringify(linksArray))
    }

    return linksArray
};

export function copyLink(url) {
    navigator.clipboard.writeText(url)
    toast.success('Link copied to clipboard!')
}

export function formatUrl(string) {
    let url;

    try {
        url = new URL(string);

        if (!url.hostname) {
            // cases where the hostname was not identified
            // ex: user:password@www.example.com, example.com:8000
            url = new URL("https://" + string);
        }
    } catch (error) {
        if (isValidDomainName(string)) {
            url = new URL("https://" + string);
        }
    }

    return url;
}

export function saveTextAsFile(textToWrite, fileNameToSaveAs) {
    let textFileAsBlob = new Blob([textToWrite], { type: 'application/json' });
    let downloadLink = document.createElement('a');
    downloadLink.download = fileNameToSaveAs;
    downloadLink.innerHTML = 'Download File';

    if (window.webkitURL != null) {
        downloadLink.href = window.webkitURL.createObjectURL(textFileAsBlob);
    } else {
        downloadLink.href = window.URL.createObjectURL(textFileAsBlob);
        downloadLink.style.display = 'none';
        document.body.appendChild(downloadLink);
    }

    downloadLink.click();
}
