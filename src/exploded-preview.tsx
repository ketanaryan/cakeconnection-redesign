/** Standalone preview page for the exploded-cake scroll showcase (open /exploded.html). */
import React from 'react';
import ReactDOM from 'react-dom/client';
import { ExplodedCakeShowcase } from './components/ExplodedCakeShowcase';
import './index.css';

const Spacer: React.FC<{ label: string }> = ({ label }) => (
  <div className="flex h-[60vh] items-center justify-center bg-[#FDFBF7] text-[11px] font-bold uppercase tracking-[0.3em] text-[#9A8B7E]">
    {label}
  </div>
);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Spacer label="Preview · rest of the site above ↓" />
    <ExplodedCakeShowcase
      onCustomize={() => alert('Customize Your Cake → will open the cake designer')}
      onOrder={() => alert('Order Now → will add to cart')}
    />
    <Spacer label="Rest of the site continues ↑" />
  </React.StrictMode>
);
