import { useRef } from 'react'
import { Plus } from 'lucide-react'

export default function Disclosure({ label, children }) {
  const animation = useRef(null)
  function toggle(event) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    event.preventDefault()
    const summary = event.currentTarget
    const node = summary.parentElement
    const opening = animation.current?.closing ?? !node.open
    const from = node.getBoundingClientRect().height
    animation.current?.cancel()
    node.open = true
    node.classList.toggle('closing', !opening)
    const bounds = node.getBoundingClientRect()
    const to = opening ? bounds.height : summary.getBoundingClientRect().bottom - bounds.top
    const tween = node.animate(
      { height: [from + 'px', to + 'px'] },
      { duration: opening ? 430 : 330, easing: 'cubic-bezier(.22,.72,.18,1)' },
    )
    animation.current = tween
    tween.closing = !opening
    tween.onfinish = () => {
      if (animation.current !== tween) return
      node.open = opening
      node.classList.remove('closing')
      animation.current = null
    }
  }
  return (
    <details>
      <summary onClick={toggle}>
        {label}
        <Plus size={20} />
      </summary>
      <p>{children}</p>
    </details>
  )
}
