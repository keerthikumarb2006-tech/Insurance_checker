@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,400&display=swap');
@import "tailwindcss";

@theme {
  --font-syne: "Syne", sans-serif;
  --font-dm: "DM Sans", sans-serif;
}

@layer base {
  body {
    background: #0b1120;
    color: #e8eaf0;
    font-family: var(--font-dm);
  }
}

@layer components {
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    background: rgba(29,158,117,0.12);
    border: 1px solid rgba(29,158,117,0.3);
    border-radius: 999px;
    padding: 5px 14px;
    font-size: 11px;
    font-weight: 500;
    color: #5DE8B5;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .badge-dot {
    width: 7px; height: 7px;
    border-radius: 50%;
    background: #1D9E75;
    box-shadow: 0 0 6px #1D9E75;
  }

  .search-box input {
    flex: 1;
    height: 50px;
    background: #131d2e;
    border: 1px solid #1e2d42;
    border-radius: 12px;
    color: #e8eaf0;
    font-size: 14px;
    padding: 0 1.1rem;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
  }

  .search-box input::placeholder { color: #445566; }

  .search-box input:focus {
    border-color: #1D9E75;
    box-shadow: 0 0 0 3px rgba(29,158,117,0.15);
  }

  .search-box button {
    height: 50px;
    padding: 0 1.6rem;
    background: #1D9E75;
    color: #fff;
    border: none;
    border-radius: 12px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
    transition: all 0.2s;
  }

  .search-box button:hover { background: #17b885; }
  .search-box button:active { transform: scale(0.97); }
  .search-box button:disabled { background: #1e2d42; color: #445566; cursor: not-allowed; }

  .spinner {
    width: 42px; height: 42px;
    border: 3px solid #1e2d42;
    border-top-color: #1D9E75;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin { to { transform: rotate(360deg); } }

  .card {
    background: #131d2e;
    border: 1px solid #1e2d42;
    border-radius: 14px;
    padding: 1.25rem 1.5rem;
  }

  .verdict-card {
    border-radius: 14px;
    padding: 1.25rem 1.5rem;
    display: flex;
    align-items: flex-start;
    gap: 1rem;
    border: 1px solid;
  }

  .verdict-card.legit { background: rgba(29,158,117,0.08); border-color: rgba(29,158,117,0.35); }
  .verdict-card.caution { background: rgba(239,159,39,0.08); border-color: rgba(239,159,39,0.35); }
  .verdict-card.risk { background: rgba(226,75,74,0.08); border-color: rgba(226,75,74,0.35); }

  .bar-bg {
    height: 8px;
    background: #1e2d42;
    border-radius: 999px;
    overflow: hidden;
  }

  .bar-fill {
    height: 100%;
    border-radius: 999px;
    transition: width 1.1s cubic-bezier(.22,1,.36,1);
  }

  .complaint {
    background: #0f1929;
    border-radius: 8px;
    padding: 0.7rem 0.9rem;
    font-size: 12.5px;
    color: #7a8fa8;
    line-height: 1.5;
    border-left: 3px solid #1e2d42;
  }

  .complaint.pos { border-left-color: #1D9E75; }
  .complaint.neg { border-left-color: #E24B4A; }
  .complaint.neu { border-left-color: #EF9F27; }

  .tag {
    display: inline-block;
    background: #0f1929;
    border: 1px solid #1e2d42;
    border-radius: 999px;
    padding: 3px 10px;
    font-size: 11px;
    color: #6677aa;
  }

  .tag.danger { border-color: rgba(226,75,74,0.3); color: #E24B4A; }
}
