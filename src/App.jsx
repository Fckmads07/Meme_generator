import { useEffect, useState } from 'react'
import Wheel from '../components/Wheel/Wheel'
import Editor from '../components/Editor/Editor'

export default function App() {
  const [memes, setMemes] = useState([])
  const [picked, setPicked] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('https://api.imgflip.com/get_memes')
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then((data) => {
        if (!data.success || !data.data?.memes?.length) throw new Error('Réponse invalide')
        setMemes(data.data.memes)
        setPicked((current) => current ?? data.data.memes[0])
      })
      .catch(() => setError('Les modèles ne se chargent pas. Vérifie ta connexion et recharge la page, ou utilise ta propre image.'))
  }, [])

  return (
    <>
      <header>
        <h1>Générateur de mèmes</h1>
        <p>Fais tourner la roue, écris ton texte, enregistre.</p>
      </header>
      <main>
        <p className="status" role="status">{error || (memes.length ? '' : 'Chargement des modèles…')}</p>
        {memes.length > 0 && <Wheel memes={memes} picked={picked} onPick={setPicked} />}
        <Editor key={picked?.id ?? 'empty'} meme={picked} onOwnImage={setPicked} />
      </main>
      <footer>Modèles : <a href="https://imgflip.com/memetemplates">Imgflip</a>. Ton texte et tes photos restent dans ton navigateur.</footer>
    </>
  )
}
