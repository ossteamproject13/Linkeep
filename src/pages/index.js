import { useState, useEffect, useRef } from 'react'
import { AppHeader } from '@/components/AppHeader'
import { Links } from '@/components/Links'
import { Placeholder } from '@/components/Placeholder'
import { isValidHttpUrl, fetchUrlMetadata, formatUrl, saveTextAsFile, readStoredLinks } from '@/utils/common'
import { toast, Toaster } from 'react-hot-toast'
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
  const [hasValidUrl, setHasValidUrl] = useState(false)
  const [showSpinner, setShowSpinner] = useState(false);

  useEffect(() => {
    textInput.current.focus()
    setLinks(readStoredLinks())
  }, [])

  useEffect(() => {
    setHasValidUrl(false)
    let formattedUrl

    if (url !== '') {
      formattedUrl = formatUrl(url);
    }

    if (url !== '' && !isValidHttpUrl(formattedUrl?.href)) {
      const query = url.toLowerCase()
      setLinks(readStoredLinks().filter(link => link.title?.toLowerCase().includes(query)))
    }

    if (url === '' || isValidHttpUrl(formattedUrl?.href)) {
      setLinks(readStoredLinks())
      textInput.current.focus()
    }

    if (isValidHttpUrl(formattedUrl?.href)) {
      setHasValidUrl(true)
    }
  }, [url])

  const handleChange = (event) => {
    setUrl(event.target.value)
  };

  const handleKeyDown = async (event) => {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      saveLink()
    }
  };

  async function saveLink() {
    if (showSpinner) return

    const formattedUrl = formatUrl(url);

    if (!isValidHttpUrl(formattedUrl)) {
      toast.error('Please enter a valid URL');
      return
    }

    if (checkLinkExists(formattedUrl)) {
      toast.error('Bam! You already have this link saved');
      return
    }

    setShowSpinner(true)
    try {
      const savedLinks = await fetchUrlMetadata(formattedUrl)
      reloadLinks(savedLinks)
    } catch (error) {
      toast.error('Could not save the link. Check your browser storage.')
    } finally {
      setShowSpinner(false)
      textInput.current?.focus()
    }
  }
  
  function reloadLinks(links) {
    if (!Array.isArray(links))
      return
    
    toast.success('Link saved!')
    setLinks(links)
    setUrl('')
  }

  function deleteLink(id) {
    Dialog.fire({
      text: 'Are you sure you want to delete this link?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
			cancelButtonColor: '#8e77e5',
      confirmButtonText: 'Yes, delete it!',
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
        toast.success('Link deleted!')
      }
    })
  }

  function checkLinkExists(url) {
    return readStoredLinks().some(link => link.url === (url.href ?? String(url)))
  }

  function exportBookmarks() {
    const links = readStoredLinks()

    if (links.length === 0) {
      toast.error('No bookmarks to be exported!')
      return
    }

    saveTextAsFile(
      JSON.stringify(links),
      'linksnatch-bookmarks-' + Math.floor(Date.now() / 1000) + '.json'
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
      toast.error('Not a valid file.')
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
        toast.error('Not a valid bookmarks file.')
        return
      }

      const existingLinks = readStoredLinks()
      if (existingLinks.length > 0) {
        Dialog.fire({
          text: 'Do you want to merge the imported links with your existing links?',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#d33',
          cancelButtonColor: '#8e77e5',
          confirmButtonText: 'Yes, merge it!',
          cancelButtonText: 'No',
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
          toast.success('Bookmarks imported!')
        })
      } else {
        localStorage.setItem('links', JSON.stringify(importedLinks))
        setLinks(importedLinks)
        toast.success('Bookmarks imported!')
      }
    };

    fileReader.onerror = () => toast.error('Could not read the bookmarks file.')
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
      />

      <AppHeader />

      {/* 링크 입력창, 저장, 내보내기/가져오기 */}
      <section className="add">
        <div className="add-row">
          <input
            type="text"
            className={`add-input ${hasValidUrl ? 'valid' : ''}`}
            placeholder="링크를 붙여넣거나 북마크를 검색하세요"
            aria-label="링크 붙여넣기 또는 검색"
            id="url"
            name="url"
            value={url}
            ref={textInput}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            disabled={showSpinner}
          />
          <button type="button" className="add-save" onClick={() => saveLink()} disabled={showSpinner}>
            {showSpinner ? '저장 중…' : '저장'}
          </button>
        </div>

        <div className="add-tools">
          <button type="button" onClick={() => exportBookmarks()}>내보내기</button>
          <button type="button" onClick={importBookmarks}>가져오기</button>
          <input
            style={{display: 'none'}}
            ref={importFile}
            type="file"
            onChange={handleImportFile}
          />
        </div>
      </section>

      {links?.length > 0 && (
        <Links links={links} deleteLink={deleteLink} />
      )}

      {links.length === 0 && (
        <Placeholder />
      )}
    </>
  )
}
