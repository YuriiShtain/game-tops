import { Compass, Home } from 'lucide-react'
import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div className="container-page grid min-h-[65vh] place-items-center py-16">
      <div className="max-w-lg text-center">
        <p className="font-display text-[110px] leading-none font-black text-white/[0.06] sm:text-[150px]">
          404
        </p>
        <h1 className="-mt-8 font-display text-3xl font-black text-white">
          Этот тайтл не найден
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted">
          Страница потерялась где-то между сохранениями. Вернись на главную или
          загляни в каталоги — там точно есть что-то интересное.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-primary">
            <Home size={16} />
            На главную
          </Link>
          <Link to="/catalog" className="btn-secondary">
            <Compass size={16} />
            В каталог
          </Link>
        </div>
      </div>
    </div>
  )
}
