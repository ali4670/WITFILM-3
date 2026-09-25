import React from 'react'
import { Link } from 'react-router-dom'

const MovieCard = ({ movie }) => {
  const { id, title, poster_path, release_date, original_language, vote_average } = movie
  const posterUrl = poster_path
    ? `https://image.tmdb.org/t/p/w500${poster_path}`
    : '/No-Poster.png'

  return (
    <Link className='movie-card' to={`/movie/${id}`}>
      <img
        src={posterUrl}
        alt={title}
        onError={(event) => {
          event.currentTarget.onerror = null
          event.currentTarget.src = '/No-Poster.png'
        }}
      />

      <div className='mt-4'>
        <h3>{title}</h3>
      </div>
      <div className='content'>
        <div className='rating'>
          <img src='Rating.svg' alt='star ICON' />
          <p>{vote_average ? vote_average.toFixed(1) : 'N/A'}</p>
        </div>
        <span>•</span>
        <div className='language'>
          <p className='lang'>{original_language}</p>
        </div>
        <span>•</span>
        <p className='year'>{release_date ? release_date.split('-')[0] : 'N/A'}</p>
      </div>
    </Link>
  )
}

export default MovieCard
