import React from 'react';
import Chat from './components/Chat';
import './styles.scss';

function App() {
    return (
        <div className="app">
            <header className="app-header">
                <h1>🤖 RAG Chatbot</h1>
                <p>Ask questions and get AI-powered responses with context</p>
            </header>
            <main className="app-main">
                <Chat />
            </main>
            <footer className="app-footer">
                <p>Powered by OpenAI, Pinecone, and React</p>
            </footer>
        </div>
    );
}

export default App;
