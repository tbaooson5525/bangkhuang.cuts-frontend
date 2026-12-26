type Props = { message: string | null };

export default function ServerError({ message }: Props) {
  if (!message) return null;
  return <p className='text-shu-dark text-sm'>{message}</p>;
}
