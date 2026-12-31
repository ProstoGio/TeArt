/* Icons are decorative; buttons carry the accessible name. */

const paths = {
  down: 'M6 9l6 6 6-6',
  left: 'M15 6l-6 6 6 6',
  right: 'M9 6l6 6-6 6',
  check: 'M5 12.500l4.500 4.500L19 7.500',
  edit: 'M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4',
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  external: 'M14 4h6v6M20 4l-9 9M18 14v5H5V6h5',
  phone: 'M22 17v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2 4.200A2 2 0 0 1 4.100 2h3a2 2 0 0 1 2 1.700l.7 2.900a2 2 0 0 1-.5 2.100L8 10a16 16 0 0 0 6 6l1.300-1.300a2 2 0 0 1 2.100-.5l2.900.7A2 2 0 0 1 22 17z',
  mail: 'M3 5h18v14H3zM3 7l9 6 9-6',
  chat: 'M21 11.500a8.500 8.500 0 0 1-12.300 7.600L3 21l1.900-5.700A8.500 8.500 0 1 1 21 11.500z',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 100-8 4 4 0 000 8z',
}
export type IconName = keyof typeof paths
export function Icon({ name }: { name: IconName }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}
