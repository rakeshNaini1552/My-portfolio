import React from "react";
import {companyLogos, wideLogos} from "../portfolio";

// Decorative: the company's name is always written beside it.
export default function Logo({company}) {
  const src = companyLogos[company];
  return src ? (
    <img
      className={wideLogos.includes(company) ? "logo is-wide" : "logo"}
      src={src}
      alt=""
    />
  ) : (
    <span className="logo" aria-hidden="true">
      {company[0]}
    </span>
  );
}
