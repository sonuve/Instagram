import React from 'react'
import { Button } from './ui/button'
import { VideoIcon } from 'lucide-react'

function CallButton({handleVideocall}) {
  return (
    <div className='flex items-center w-full max-w-7xl mx-auto absolute top-0 p-3 '>
        <Button onClick={handleVideocall} className="btn bg-amber-400 text-black text-md">
            <VideoIcon className='w-7 h-7'/>
        </Button>

    </div>
  )
}

export default CallButton