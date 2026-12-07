import { useState, useEffect, useRef } from 'react'
import { AppHeader } from '@/components/AppHeader'
import { Links } from '@/components/Links'
import { isValidHttpUrl, fetchUrlMetadata, formatUrl, saveTextAsFile, readStoredLinks, addBookmark } from '@/utils/common'
import { toast, Toaster } from 'react-hot-toast'
import { PUBLIC_TAG } from '@/data/tags'
import { NextSeo } from 'next-seo'
import Swal from 'sweetalert2'
import withReactContent from 'sweetalert2-react-content'
import { publicRuntimeConfig } from 'next.config'

export default function Home() {
  const Dialog = withReactContent(Swal)
  const textInput = useRef(null)
  const importFile = useRef(null)
  const [url, setUrl] = useState('')
  const [links, setLinks] = useState([])
  const [showSpinner, setShowSpinner] = useState(false);
  const [editingLinkId, setEditingLinkId] = useState(null)
  const hasValidUrl = isValidHttpUrl(formatUrl(url)?.href)
  const search = editingLinkId === null && !hasValidUrl ? url : ''

  useEffect(() => {
    textInput.current.focus()
    setLinks(readStoredLinks())
    function syncBookmarks(event) {
      if (event.key === 'links' || event.key === null) setLinks(readStoredLinks())
    }
    window.addEventListener('storage', syncBookmarks)
    return () => window.removeEventListener('storage', syncBookmarks)
  }, [])

  useEffect(() => {
    if (editingLinkId !== null) {
      textInput.current?.focus()
      textInput.current?.select()
    }
  }, [editingLinkId])

  function updateLink(link) {
    if (showSpinner) return

    setEditingLinkId(link.id)
    setUrl(link.url)
    textInput.current?.focus()
  }

  function cancelUpdate() {
    setEditingLinkId(null)
    setUrl('')
    textInput.current?.focus()
  }

  const handleChange = (event) => {
    setUrl(event.target.value)
  };

  const handleKeyDown = async (event) => {
    if (event.key === 'Escape' && editingLinkId !== null && !event.nativeEvent.isComposing && !showSpinner) {
      cancelUpdate()
      return
    }

    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault()
      await saveLink()
    }
  };

  async function saveLink() {
    if (showSpinner) return

    const formattedUrl = formatUrl(url);

    if (!isValidHttpUrl(formattedUrl)) {
      toast.error('올바른 URL을 입력해 주세요.');
      return
    }

    if (checkLinkExists(formattedUrl, editingLinkId)) {
      toast.error('이런! 이미 저장된 링크입니다.');
      return
    }

    setShowSpinner(true)
    try {
      const savedLinks = await fetchUrlMetadata(formattedUrl, editingLinkId)
      reloadLinks(savedLinks, editingLinkId !== null)
    } catch (error) {
      toast.error(editingLinkId !== null
        ? '북마크를 업데이트하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.'
        : '링크를 저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.')
    } finally {
      setShowSpinner(false)
      textInput.current?.focus()
    }
  }
  
  function reloadLinks(links, isUpdating = false) {
    if (!Array.isArray(links))
      return
    
    toast.success(isUpdating ? '북마크가 업데이트되었습니다.' : '북마크가 저장되었습니다.')
    setLinks(links)
    setUrl('')
    setEditingLinkId(null)
  }

  function savePolicy({ title, summary, url }) {
    try {
      const stored = readStoredLinks()
      const next = addBookmark({ title, summary, url, tag: PUBLIC_TAG }, stored)
      setLinks(next)
      if (next === stored) toast('이미 저장된 북마크입니다.')
      else toast.success('북마크에 저장했습니다.')
    } catch {
      toast.error('북마크를 저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.')
    }
  }

  function deleteLink(id) {
    Dialog.fire({
      text: '북마크를 삭제하시겠습니까?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: '삭제',
      cancelButtonText: '취소',
      showClass: {
        backdrop: 'swal2-noanimation', // disable backdrop animation
        popup: '',                     // disable popup animation
        icon: ''                       // disable icon animation
      },
      hideClass: {
        popup: '',                     // disable popup fade-out animation
      },
    }).then((result) => {
      if (result.isConfirmed) {
        const links = readStoredLinks()
        const filteredLinks = links.filter(link => link.id !== id)
        localStorage.setItem('links', JSON.stringify(filteredLinks))
        setLinks(filteredLinks)
        if (editingLinkId === id) cancelUpdate()
        toast.success('북마크가 삭제되었습니다.')
      }
    })
  }

  function checkLinkExists(url, excludedId = null) {
    return readStoredLinks().some(link => link.id !== excludedId && link.url === (url.href ?? String(url)))
  }

  function exportBookmarks() {
    const links = readStoredLinks()

    if (links.length === 0) {
      toast.error('내보낼 북마크가 없습니다!')
      return
    }

    saveTextAsFile(
      JSON.stringify(links),
      'linkeep-bookmarks-' + Math.floor(Date.now() / 1000) + '.json'
    )
  }

  function importBookmarks() {
    importFile.current.click()
  }

  function handleImportFile(event) {
    const fileObj = event.target.files && event.target.files[0]

    if (!fileObj) {
      return
    }

    if (fileObj.type !== 'application/json' && !fileObj.name.toLowerCase().endsWith('.json')) {
      toast.error('올바른 파일이 아닙니다.')
      event.target.value = null
      return
    }

    const fileReader = new FileReader();
    fileReader.onload = (e) => {
      const contents = e.target.result
      let importedLinks
      try {
        importedLinks = JSON.parse(contents)
        if (!Array.isArray(importedLinks) || importedLinks.some(link =>
          !link || typeof link.id !== 'string' ||
          typeof link.url !== 'string' || !isValidHttpUrl(link.url) ||
          (link.title != null && typeof link.title !== 'string') ||
          (link.summary != null && typeof link.summary !== 'string') ||
          (link.tag != null && typeof link.tag !== 'string')
        )) {
          throw new Error('Invalid bookmarks')
        }
      } catch (error) {
        toast.error('올바른 북마크 파일이 아닙니다.')
        return
      }

      const existingLinks = readStoredLinks()
      if (existingLinks.length > 0) {
        Dialog.fire({
          text: '가져온 북마크를 기존 북마크와 합치시겠습니까?',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#d33',
          cancelButtonColor: '#8e77e5',
          confirmButtonText: '합치기',
          cancelButtonText: '취소',
          showClass: {
            backdrop: 'swal2-noanimation', // disable backdrop animation
            popup: '',                     // disable popup animation
            icon: ''                       // disable icon animation
          },
          hideClass: {
            popup: '',                     // disable popup fade-out animation
          },
        }).then((result) => {
          if (result.isConfirmed) {
            const urls = new Set(existingLinks.map(link => link.url))
            const ids = new Set(existingLinks.map(link => link.id))
            importedLinks.forEach(link => {
              if (!urls.has(link.url)) {
                let id = link.id
                while (ids.has(id)) id = Math.random().toString(36).slice(2, 10)
                existingLinks.push({ ...link, id })
                urls.add(link.url)
                ids.add(id)
              }
            })

            importedLinks = existingLinks
          }

          localStorage.setItem('links', JSON.stringify(importedLinks))
          setLinks(importedLinks)
          cancelUpdate()
          toast.success('북마크를 가져왔습니다.')
        })
      } else {
        localStorage.setItem('links', JSON.stringify(importedLinks))
        setLinks(importedLinks)
        cancelUpdate()
        toast.success('북마크를 가져왔습니다.')
      }
    };

    fileReader.onerror = () => toast.error('파일을 읽지 못했습니다.')
    fileReader.readAsText(fileObj)
    event.target.value = null;
  }

  return (
    <>
      <NextSeo
        title={publicRuntimeConfig.app_name + ' — ' + publicRuntimeConfig.app_short_description}
      />

      <Toaster
        position="top-center"
        reverseOrder={false}
        toastOptions={{ style: { borderRadius: 12 } }}
      />

      <AppHeader />
      <main className="library-shell">
        <div className="library-intro">
          <h1>필요한 링크를 한곳에 모아두세요</h1>
        </div>
        <div className="library-tools">
        <div className={hasValidUrl ? 'link-entry is-valid' : 'link-entry'}>
          <span aria-hidden="true" className="link-symbol">↗</span>
          <input
            type="text"
            className={`flex-1 min-w-0 h-12 px-4 text-[15px] bg-page outline-none`}
            placeholder={editingLinkId !== null ? '새 URL을 입력하고 Enter를 눌러 업데이트하세요' : '링크 붙여넣기 또는 검색'}
            aria-label={editingLinkId !== null ? '업데이트할 URL 입력' : '링크 붙여넣기 또는 검색'}
            id="url"
            name="url"
            value={url}
            ref={textInput}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            disabled={showSpinner}
          />
          <button type="button" className="h-12 px-6 bg-btn text-btn-text font-semibold transition-colors enabled:hover:bg-[var(--button-hover)] disabled:opacity-60" onClick={() => saveLink()} disabled={showSpinner}>
            {showSpinner
              ? (editingLinkId !== null ? '업데이트 중…' : '저장 중…')
              : (editingLinkId !== null ? '업데이트' : '링크 저장')}
          </button>
        </div>


      <div className="transfer-tools">
          {editingLinkId !== null && (
            <button type="button" className="py-1.5 text-sub hover:text-[var(--accent)]" onClick={cancelUpdate} disabled={showSpinner}>업데이트 취소</button>
          )}
          <button type="button" className="py-1.5 text-sub hover:text-[var(--accent)]" onClick={() => exportBookmarks()}>내보내기</button>
          <button type="button" className="py-1.5 text-sub hover:text-[var(--accent)]" onClick={importBookmarks} disabled={showSpinner}>가져오기</button>
          <input
            style={{display: 'none'}}
            ref={importFile}
            type="file"
            onChange={handleImportFile}
          />
      </div>

        </div>
      <Links links={links} deleteLink={deleteLink} updateLink={updateLink} isSaving={showSpinner}
        search={search} savePolicy={savePolicy} />
      </main>
    </>
  )
}
