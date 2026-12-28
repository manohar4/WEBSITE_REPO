import React, { useContext, useLayoutEffect, useRef } from 'react';
import Header from '../components/Header';
import '../css/DesignLibrary.css';
import { FetchDesignLibrary } from '../helper/Context';

function Resource({ item }) {
  const logo = item.Attachments?.[0]?.url;
  const Tag = item.Link ? 'a' : 'div';
  return (
    <Tag className="cardLib" {...(item.Link ? {href:item.Link, target:'_blank', rel:'noopener noreferrer'} : {})}>
      {logo && <img src={logo} alt="" />}
      <div className="library-copy">
        <h4 className="ItemName">
          {item.ItemName}
          {item.Favourite && <span className="myFav">{item.Favourite}</span>}
        </h4>
        <p className="ItemName">{item.Description}</p>
      </div>
    </Tag>
  );
}

export default function DesignLibrary() {
  const { designLibraryData } = useContext(FetchDesignLibrary);
  const panel = useRef(null);
  useLayoutEffect(() => {
    const node = panel.current;
    const fit = () => {
      const top = Math.max(0, node.getBoundingClientRect().top);
      node.style.setProperty('--panel-height', Math.max(180, window.innerHeight - top) + 'px');
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(node.previousElementSibling);
    window.addEventListener('resize', fit);
    window.addEventListener('scroll', fit, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', fit);
      window.removeEventListener('scroll', fit);
    };
  }, []);
  return (
    <div className="DesignLibrary">
      <div className="col">
        <div className="row">
          <Header back backTo="/OtherActivities" headerTitle={<p>Design Bookmarks</p>} />
          <div ref={panel} className="bookmark-scroll" role="region" aria-label="Design bookmarks" tabIndex={0}>
            {designLibraryData.map(({catergory, Items}, index) => (
              <section key={catergory} aria-labelledby={'bookmark-title-' + index}>
                <h2 id={'bookmark-title-' + index}>{catergory.replace(/^\d+\.\s*/, '')}</h2>
                <div className="grid">
                  {Items.map((item, i) => <Resource key={item.ItemName + '-' + i} item={item} />)}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
