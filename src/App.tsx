import { ArtworksTable } from './components/ArtworksTable'

function App() {
    return (
        <div className="container">
            <header className="header">
                <div className="title-group">
                    <h1>Artworks <span>Collection</span></h1>
                    <p>Art Institute of Chicago</p>
                </div>
            </header>

            <main>
                <ArtworksTable />
            </main>
        </div>
    )
}

export default App
