import React, { useEffect, useState } from 'react'
import Search from './componets/search'
import Spinner from './componets/spinner'
import MovieCard from './componets/MovieCard'
import {useDebounce} from 'react-use/esm'
import { fetchTmdb } from './tmdb'
const App = () => {
  const [searchterm,setSearchTerm] = useState('');
  const [error,setError] = useState(null);
  const [movies,setMovies] = useState([]);
  const [loading,setLoading] = useState(false);
  const [topMovies,setTopMovies] = useState([]);
  const [topLoading,setTopLoading] = useState(true);
  const [topError,setTopError] = useState(null);

  const fetchmovies = async (query = "") => {
    setLoading(true);
    setError(null);
    try{
      const endpoint = query
        ? `/search/movie?query=${encodeURIComponent(query)}`
        : '/discover/movie?sort_by=popularity.desc'
      const data = await fetchTmdb(endpoint)

      if (!Array.isArray(data.results)) {
        throw new Error('Invalid response from TMDB')
      }

      setMovies(data.results)

    }catch(error){
      console.error('Error fetching movies:', error);
      setError('Failed to fetch movies. Please try again later.');
    }finally{
      setLoading(false);
    }
  }
  useDebounce(
    () => {
      fetchmovies(searchterm)
    },
    500,
    [searchterm]
  )

  useEffect(() => {
    let active = true

    const fetchTopMovies = async () => {
      try {
        const data = await fetchTmdb('/movie/top_rated')

        if (active && Array.isArray(data.results)) {
          setTopMovies(data.results.slice(0, 10))
        }
      } catch {
        if (active) setTopError('Unable to load top movies right now.')
      } finally {
        if (active) setTopLoading(false)
      }
    }

    fetchTopMovies()

    return () => {
      active = false
    }
  }, [])

  return (
    <main>
      <div className='pattern'/>
      <div className='wrapper'>
        <header>
          <img className='site-logo' src='/logo.png' alt='wetfilm' />
          <img src='./hero-img.png' alt='Hero Banner'/>
          <h1>Find <span className='text-gradient'>Movies</span> You will Enjoy without the Hassle</h1>
        <Search searchterm ={searchterm} setSearchTerm={setSearchTerm} />
        </header>
        <section className='top-movies'>
          <div className='section-heading'>
            <div>
              <p className='section-kicker'>Curated for you</p>
              <h2>Top 10 Movies</h2>
            </div>
            <span className='section-note'>Highest rated</span>
          </div>
          {topLoading ? (
            <Spinner />
          ) : topError ? (
            <p className='error text-red-500'>{topError}</p>
          ) : (
            <ol className='top-movies-list'>
              {topMovies.map((movie, index) => (
                <li className='top-movie-item' key={movie.id}>
                  <span className='top-movie-rank'>{index + 1}</span>
                  <MovieCard movie={movie} />
                </li>
              ))}
            </ol>
          )}
        </section>
        <section className='all-movies'>
          <div>
            <h2 className='text-2xl mt-10'>All Movies</h2>
            {loading ? (
              <Spinner />
            ) : error ? (
              <p className='error text-red-500'>{error}</p>
            ) : (
              <ul>
                {movies.map((movie) => (
                 <MovieCard key={movie.id} movie={movie} />
                 ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}

export default App