import { useEffect, useRef, useState } from 'react';

const QUICK_PROMPTS = ['Japandi', 'Kyoto walnut', 'Brass lamp', 'Modern Luxe'];

export default function AiAutocompleteSearch() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [source, setSource] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [selectedItem, setSelectedItem] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const containerRef = useRef(null);
  const skipNextFetchRef = useRef(false);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (skipNextFetchRef.current) {
      skipNextFetchRef.current = false;
      return;
    }

    const trimmed = query.trim();
    if (!trimmed) {
      setSuggestions([]);
      setIsOpen(false);
      setIsLoading(false);
      setErrorMsg(null);
      setActiveIndex(-1);
      return;
    }

    const controller = new AbortController();
    const timerId = setTimeout(async () => {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const res = await fetch('/api/ai/autocomplete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({ query: trimmed }),
        });
        if (!res.ok) {
          throw new Error(`Request failed (${res.status})`);
        }
        const data = await res.json();
        const nextSuggestions = Array.isArray(data.suggestions) ? data.suggestions : [];
        setSuggestions(nextSuggestions);
        setSource(data.source || 'ai-semantic-fallback');
        setIsOpen(nextSuggestions.length > 0);
        setActiveIndex(-1);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setSuggestions([]);
        setIsOpen(false);
        setErrorMsg('Unable to reach /api/ai/autocomplete');
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 250);

    return () => {
      clearTimeout(timerId);
      controller.abort();
    };
  }, [query]);

  const selectSuggestion = (item) => {
    skipNextFetchRef.current = true;
    setQuery(item.phrase);
    setSelectedItem({ ...item, source });
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (event) => {
    if (!isOpen || suggestions.length === 0) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = activeIndex >= 0 ? suggestions[activeIndex] : suggestions[0];
      if (target) selectSuggestion(target);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <section id="ai-search" className="ai-search-section" aria-label="AI Design & Product Search">
      <div className="ai-search-header">
        <div>
          <p className="ai-search-eyebrow">AI-Powered Search</p>
          <h2 className="ai-search-title">Intelligent Room &amp; Decor Autocomplete</h2>
        </div>
        {source && (
          <span className="ai-source-badge">
            Engine: {source === 'llm' ? 'LLM' : 'Semantic Fallback'}
          </span>
        )}
      </div>

      <div className="ai-combobox-wrapper" ref={containerRef}>
        <div className="ai-input-row">
          <input
            type="text"
            className="ai-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => {
              if (suggestions.length > 0) setIsOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Try 'Japandi', 'Kyoto walnut', 'brass lamp', or 'Modern Luxe'..."
            aria-label="Search ShineHome styles and decor"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={isOpen}
            aria-controls="ai-suggestion-listbox"
          />
          {isLoading && <span className="ai-loading-badge">Thinking...</span>}
          {!isLoading && query && (
            <button
              type="button"
              className="ai-clear-btn"
              onClick={() => {
                setQuery('');
                setSuggestions([]);
                setSelectedItem(null);
                setIsOpen(false);
              }}
            >
              Clear
            </button>
          )}
        </div>

        <div className="ai-quick-prompts">
          <span className="ai-quick-label">Try:</span>
          {QUICK_PROMPTS.map((preset) => (
            <button
              key={preset}
              type="button"
              className="ai-quick-chip"
              onClick={() => {
                skipNextFetchRef.current = false;
                setQuery(preset);
              }}
            >
              {preset}
            </button>
          ))}
        </div>

        {errorMsg && <p className="ai-error-text">{errorMsg}</p>}

        {isOpen && suggestions.length > 0 && (
          <ul
            id="ai-suggestion-listbox"
            className="ai-dropdown"
            role="listbox"
            aria-label="Autocomplete suggestions"
          >
            {suggestions.map((item, idx) => (
              <li
                key={`${item.phrase}-${idx}`}
                role="option"
                aria-selected={idx === activeIndex}
                className={`ai-option ${idx === activeIndex ? 'active' : ''}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectSuggestion(item);
                }}
              >
                <div className="ai-option-main">
                  <span className="ai-option-phrase">{item.phrase}</span>
                  <span className="ai-option-match">
                    {item.matchType}: {item.matchTitle}
                  </span>
                </div>
                <span className="ai-category-badge">{item.category}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {selectedItem && (
        <div className="ai-selected-preview" aria-live="polite">
          <div className="ai-preview-top">
            <span className="ai-category-badge">{selectedItem.category}</span>
            <span className="ai-preview-type">{selectedItem.matchType} Match</span>
          </div>
          <h3 className="ai-preview-title">{selectedItem.matchTitle}</h3>
          <p className="ai-preview-phrase">
            Selected query: &ldquo;{selectedItem.phrase}&rdquo;
            {selectedItem.price ? ` · $${selectedItem.price}` : ''}
          </p>
        </div>
      )}
    </section>
  );
}
