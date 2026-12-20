import styles from '../styles/deathscreen.module.css';

const SONG_URL = 'https://secularsolstice.github.io/songs/Time_Wrote_the_Rocks/gen/';

// Third stanza of "Time Wrote the Rocks" by Cat Faber, as sung at Secular Solstice.
const STANZA = [
  'By stem and root and branch we trace, by feather, fang and fur,',
  'How the living things that are descend from things that were',
  'The moss, the kelp, the zebrafish, the very mice and flies,',
  'Tiny, humble, wordless things how shall they tell us lies?',
  'We are kin to beasts, no other answer can we bring.',
  'The truth has left its fingerprints on every living thing.',
  'Winnowed by an aimless game of birth and blood and strife.',
  'Humans wrote the book of names\u2026 death wrote life.',
];

/** Closing verse shown at the end of every life, before the player starts over. */
export function DeathEpigraph() {
  return (
    <figure className={styles.epigraph}>
      <blockquote cite={SONG_URL} className={styles.epigraphVerse}>
        {STANZA.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </blockquote>
      <figcaption className={styles.epigraphCredit}>
        &mdash; Cat Faber,{' '}
        <a href={SONG_URL} target="_blank" rel="noopener noreferrer">
          &ldquo;Time Wrote the Rocks&rdquo;
        </a>
      </figcaption>
    </figure>
  );
}
