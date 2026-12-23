import { useEffect } from 'react'

interface PageMetaProps {
  title: string
  description: string
}

export function PageMeta({ title, description }: PageMetaProps) {
  useEffect(() => {
    document.title = title
    setMetaByName('description', description)
    setMetaByProperty('og:title', title)
    setMetaByProperty('og:description', description)
    setMetaByName('twitter:title', title)
    setMetaByName('twitter:description', description)
  }, [title, description])

  return null
}

function setMetaByName(name: string, content: string) {
  const element = document.querySelector(`meta[name="${name}"]`)
  if (element) {
    element.setAttribute('content', content)
    return
  }

  const meta = document.createElement('meta')
  meta.setAttribute('name', name)
  meta.setAttribute('content', content)
  document.head.appendChild(meta)
}

function setMetaByProperty(property: string, content: string) {
  const element = document.querySelector(`meta[property="${property}"]`)
  if (element) {
    element.setAttribute('content', content)
    return
  }

  const meta = document.createElement('meta')
  meta.setAttribute('property', property)
  meta.setAttribute('content', content)
  document.head.appendChild(meta)
}
