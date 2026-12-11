import { useState, useEffect } from 'react'
import './Meme_Generator.css'

function MemeGenerator() {

  const [allMemes, setAllMemes] = useState([])
  const [currentMeme, setCurrentMeme] = useState(null)
  const [topText, setTopText] = useState('')
  const [bottomText, setBottomText] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('https://api.imgflip.com/get_memes')
      .then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then(data => {
        const memes = data?.data?.memes
        if (!data.success || !memes?.length) throw new Error('Réponse invalide')
        setAllMemes(memes)
        setCurrentMeme(memes[Math.floor(Math.random() * memes.length)])
      })
      .catch(() => setError("Impossible de charger les images de mèmes. Vérifie ta connexion et recharge la page."))
  }, [])

     function getNewMeme() {
        const randomMeme = Math.floor(Math.random() * allMemes.length)
        setCurrentMeme(allMemes[randomMeme])
    }

    return (
        <div className="container">

      <label htmlFor="top-text">Texte du haut</label>
      <input
        id="top-text"
        type="text"
        placeholder="Texte du haut"
        value={topText}
        onChange={event => setTopText(event.target.value)}
      />

      <label htmlFor="bottom-text">Texte du bas</label>
      <input
        id="bottom-text"
        type="text"
        placeholder="Texte du bas"
        value={bottomText}
        onChange={event => setBottomText(event.target.value)}
      />

      <button onClick={getNewMeme} disabled={allMemes.length === 0}>
        Get a new meme image
      </button>

      <p className={error ? "status error" : "status"} role="status">
        {error || (allMemes.length === 0 ? 'Chargement des mèmes…' : '')}
      </p>

      {currentMeme && (
        <div className="meme">
          <img src={currentMeme.url} alt={currentMeme.name} />
          <span className="top" aria-hidden="true">{topText}</span>
          <span className="bottom" aria-hidden="true">{bottomText}</span>
        </div>
      )}

    </div>
  )


}

export default MemeGenerator
