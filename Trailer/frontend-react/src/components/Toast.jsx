export default function Toast({ toast, onClose }) {
if (!toast) return null
const { title = 'Message', text = '', tone = 'success' } = toast
const toneClasses = tone === 'error' ? 'bg-red-600' : tone === 'warn' ? 'bg-amber-500' : 'bg-emerald-600'


return (
<div className="fixed bottom-4 right-4 z-50">
<div className={`rounded-xl text-white shadow-lg px-4 py-3 ${toneClasses}`}>
<div className="font-medium">{title}</div>
{text && <div className="text-sm opacity-90">{text}</div>}
<button onClick={onClose} className="mt-2 inline-flex rounded-lg bg-black/20 px-3 py-1 text-sm hover:bg-black/30">Dismiss</button>
</div>
</div>
)
}