import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Spinner from './spinner'
import { fetchTmdb } from '../tmdb'

const posterUrl = (path, size = 'w500') => path
  ? `https://image.tmdb.org/t/p/${size}${path}`
  : '/No-Poster.png'

const formatDate = (date) => {
  if (!date) return 'N/A'

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(new Date(`${date}T00:00:00`))
}

const formatRuntime = (minutes) => {
  if (!minutes) return 'N/A'

  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  return hours ? `${hours}h ${remainingMinutes}m` : `${remainingMinutes}m`
}

const ProviderCard = ({ provider, link }) => {
  const content = (
    <>
      {provider.logo_path ? (
        <img
          src={posterUrl(provider.logo_path, 'w92')}
          alt=""
        />
      ) : (
        <span className="provider-initial">{provider.provider_name.charAt(0)}</span>
      )}
      <span>{provider.provider_name}</span>
    </>
  )

  if (!link) {
    return <div className="provider-card">{content}</div>
  }

  return (
    <a
      className="provider-card"
      href={link}
      target="_blank"
      rel="noreferrer"
    >
      {content}
    </a>
  )
}

const ProviderGroup = ({ label, providers, link }) => {
  if (!providers?.length) return null

  return (
    <div className="watch-group">
      <h3>{label}</h3>
      <div className="provider-list">
        {providers.map((provider) => (
          <ProviderCard
            key={`${label}-${provider.provider_id}`}
            provider={provider}
            link={link}
          />
        ))}
      </div>
    </div>
  )
}

const MovieDetails = () => {
  const { movieId } = useParams()
  const [movie, setMovie] = useState(null)
  const [watchData, setWatchData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true

    const loadMovie = async () => {
      setLoading(true)
      setError(null)

      try {
        const [movieData, providerData] = await Promise.all([
          fetchTmdb(`/movie/${movieId}?language=en-US`),
          fetchTmdb(`/movie/${movieId}/watch/providers`)
        ])

        if (!active) return

        setMovie(movieData)
        setWatchData(providerData)
      } catch {
        if (active) {
          setError('Unable to load this movie right now. Please try again later.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadMovie()

    return () => {
      active = false
    }
  }, [movieId])

  if (loading) {
    return (
      <main className="details-page">
        <div className="pattern" />
        <div className="details-wrapper details-loading">
          <Spinner />
        </div>
      </main>
    )
  }

  if (error || !movie) {
    return (
      <main className="details-page">
        <div className="pattern" />
        <div className="details-wrapper details-message">
          <p className="error text-red-500">{error || 'Movie not found.'}</p>
          <Link className="back-link" to="/">Back to movies</Link>
        </div>
      </main>
    )
  }

  const availableRegions = Object.keys(watchData?.results || {})
  const regionCode = availableRegions.includes('US') ? 'US' : availableRegions[0]
  const regionData = regionCode ? watchData.results[regionCode] : null
  const regionName = regionCode === 'US' ? 'United States' : regionCode || 'your region'
  const watchLink = regionData?.link
  const hasProviders = regionData && (
    regionData.flatrate?.length ||
    regionData.rent?.length ||
    regionData.buy?.length
  )

  return (
    <main className="details-page">
      <div className="pattern" />
      <div className="details-wrapper">
        <Link className="back-link" to="/">← Back to movies</Link>

        <section className="details-hero">
          {movie.backdrop_path && (
            <img
              className="details-backdrop"
              src={posterUrl(movie.backdrop_path, 'w1280')}
              alt=""
            />
          )}
          <div className="details-hero-content">
            <img
              className="details-poster"
              src={posterUrl(movie.poster_path, 'w780')}
              alt={movie.title}
              onError={(event) => {
                event.currentTarget.src = '/No-Poster.png'
              }}
            />
            <div className="details-summary">
              <p className="details-kicker">Movie details</p>
              <h1>{movie.title}</h1>
              {movie.tagline && <p className="details-tagline">{movie.tagline}</p>}
              <div className="details-meta">
                <span>{formatDate(movie.release_date)}</span>
                <span>{formatRuntime(movie.runtime)}</span>
                <span>{movie.vote_average ? `${movie.vote_average.toFixed(1)} / 10` : 'Not rated'}</span>
              </div>
              <div className="details-genres">
                {movie.genres?.map((genre) => (
                  <span key={genre.id}>{genre.name}</span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="details-overview">
          <h2>Overview</h2>
          <p>{movie.overview || 'No overview is available for this movie.'}</p>
        </section>

        <section className="watch-section">
          <div className="watch-heading">
            <div>
              <p className="details-kicker">Where to watch</p>
              <h2>Streaming options</h2>
            </div>
            <span className="region-label">{regionName}</span>
          </div>

          {hasProviders ? (
            <>
              <ProviderGroup label="Stream" providers={regionData.flatrate} link={watchLink} />
              <ProviderGroup label="Rent" providers={regionData.rent} link={watchLink} />
              <ProviderGroup label="Buy" providers={regionData.buy} link={watchLink} />
              {watchLink && (
                <a
                  className="watch-link"
                  href={watchLink}
                  target="_blank"
                  rel="noreferrer"
                >
                  View all availability options
                </a>
              )}
            </>
          ) : (
            <p className="no-providers">No streaming options are listed for this movie yet.</p>
          )}
        </section>
      </div>
    </main>
  )
}

export default MovieDetails
