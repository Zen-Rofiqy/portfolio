import React from "react";
import { coverUrl } from "./Data";

const WorkItems = ({ item, onOpenDetail }) => {
  const hasLink = Boolean(item.link) && item.link !== "#";
  const hasDetail = Boolean(item.detail);

  return (
    <div className="work__card">
      <img src={coverUrl(item.folder)} alt={item.title} className="work__img" />
      <h3 className="work__title">{item.title}</h3>

      {/* Tombol "Details" hanya dirender kalau memang ada tujuannya:
          - ada konten detail (tab "Details"/"DetailMedia", data cadangan,
            atau detail minimal cover dari Works.jsx) → buka modal
          - ada kolom Link di tab "Portfolio" → buka tab baru
          Tidak pernah lagi `<a href="#">` yang bikin halaman lompat ke atas. */}
      {hasDetail ? (
        <button
          type="button"
          className="work__button"
          onClick={() => onOpenDetail(item)}
        >
          Details <i className="bx bx-right-arrow-alt work__button-icon"></i>
        </button>
      ) : hasLink ? (
        <a
          href={item.link}
          className="work__button"
          target="_blank"
          rel="noreferrer"
        >
          Details <i className="bx bx-right-arrow-alt work__button-icon"></i>
        </a>
      ) : null}
    </div>
  );
};

export default WorkItems;
