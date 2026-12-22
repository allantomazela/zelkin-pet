import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface ListingGalleryProps {
  title: string
  photos: string[]
  activePhotoIndex: number
  lightboxOpen: boolean
  onPhotoChange: (index: number) => void
  onLightboxChange: (open: boolean) => void
}

export function ListingGallery({
  title,
  photos,
  activePhotoIndex,
  lightboxOpen,
  onPhotoChange,
  onLightboxChange,
}: ListingGalleryProps) {
  const showPrevious = () => {
    onPhotoChange(activePhotoIndex === 0 ? photos.length - 1 : activePhotoIndex - 1)
  }

  const showNext = () => {
    onPhotoChange(activePhotoIndex === photos.length - 1 ? 0 : activePhotoIndex + 1)
  }

  return (
    <>
      <div className="mb-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 rounded-3xl overflow-hidden relative group">
          <div className="md:col-span-3 aspect-[16/10] md:aspect-[16/9] bg-gray-100 relative overflow-hidden">
            <img
              src={photos[activePhotoIndex]}
              alt={title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.01]"
            />

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={showPrevious}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-gray-800 flex items-center justify-center shadow-md transition-all"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-gray-800 flex items-center justify-center shadow-md transition-all"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-full">
              {activePhotoIndex + 1} / {photos.length}
            </div>

            <button
              type="button"
              onClick={() => onLightboxChange(true)}
              className="absolute bottom-4 right-4 bg-white/95 hover:bg-white text-gray-900 text-xs font-bold px-4 py-2 rounded-xl shadow-lg flex items-center gap-2 transition-transform hover:scale-105"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Ver todas as fotos ({photos.length})
            </button>
          </div>

          <div className="hidden md:flex flex-col gap-3">
            {photos.slice(0, 3).map((photo, index) => (
              <button
                key={photo}
                type="button"
                onClick={() => onPhotoChange(index)}
                className={`relative flex-1 rounded-2xl overflow-hidden border-2 transition-all ${
                  activePhotoIndex === index
                    ? 'border-[#FF6F59] ring-2 ring-[#FF6F59]/30'
                    : 'border-transparent opacity-80 hover:opacity-100'
                }`}
              >
                <img src={photo} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex md:hidden gap-2 mt-2 overflow-x-auto pb-1">
          {photos.map((photo, index) => (
            <button
              key={photo}
              type="button"
              onClick={() => onPhotoChange(index)}
              className={`flex-shrink-0 w-20 h-14 rounded-xl overflow-hidden border-2 ${
                activePhotoIndex === index ? 'border-[#FF6F59]' : 'border-transparent opacity-70'
              }`}
            >
              <img src={photo} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      <Dialog open={lightboxOpen} onOpenChange={onLightboxChange}>
        <DialogContent className="max-w-4xl p-2 bg-black/95 text-white border-none rounded-3xl">
          <DialogHeader className="p-4 flex flex-row items-center justify-between">
            <DialogTitle className="text-white text-base font-bold">
              Galeria de Fotos — {title}
            </DialogTitle>
          </DialogHeader>
          <div className="relative aspect-[16/10] w-full max-h-[75vh] flex items-center justify-center">
            <img
              src={photos[activePhotoIndex]}
              alt=""
              className="max-h-full max-w-full object-contain rounded-xl"
            />
            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={showPrevious}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>
          <div className="p-4 flex justify-center gap-2 overflow-x-auto">
            {photos.map((photo, index) => (
              <button
                key={photo}
                type="button"
                onClick={() => onPhotoChange(index)}
                className={`w-14 h-10 rounded-lg overflow-hidden border-2 ${
                  activePhotoIndex === index ? 'border-[#FF6F59]' : 'opacity-50'
                }`}
              >
                <img src={photo} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
