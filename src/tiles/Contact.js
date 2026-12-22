import React from "react";
import {contact} from "../portfolio";
import {profile} from "../profile";
import {useCopy} from "../components/useCopy";

export default function Contact() {
  const email = profile.email;
  const [user, host] = email.split("@");
  const [message, copy] = useCopy(email);
  return (
    <section className="tile contact s12" aria-labelledby="contact">
      <div>
        <h3>{contact.title}</h3>
        <p>{contact.text}</p>
      </div>
      <a className="contact-email" href={`mailto:${email}`}>
        {user}
        <wbr />@{host}
      </a>
      <div className="contact-foot">
        <button type="button" onClick={copy}>
          <span aria-live="polite">{message || "Copy address"}</span>
        </button>
        {profile.phone && (
          <a href={`tel:+1${profile.phone.replace(/\D/g, "").slice(-10)}`}>
            {profile.phone}
          </a>
        )}
      </div>
    </section>
  );
}
