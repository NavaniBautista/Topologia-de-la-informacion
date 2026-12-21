"""Convierte los SVG calculados por el curso en figuras vectoriales para impresión."""
from pathlib import Path
import ctypes as c

rsvg=c.CDLL("librsvg-2.so.2")
cairo=c.CDLL("libcairo.so.2")
ptr=c.c_void_p
rsvg.rsvg_handle_new_from_data.restype=ptr
cairo.cairo_pdf_surface_create.restype=ptr
cairo.cairo_create.restype=ptr

class D(c.Structure):
 _fields_=[('width',c.c_int),('height',c.c_int),('em',c.c_double),('ex',c.c_double)]

def convert(f):
 data=f.read_bytes()
 h=ptr(rsvg.rsvg_handle_new_from_data(data,len(data),None))
 if not h:raise ValueError('SVG no válido '+str(f))
 size=D()
 rsvg.rsvg_handle_get_dimensions(h,c.byref(size))
 out=Path('.vistas/cuaderno')/(f.stem+'.pdf')
 surface=ptr(cairo.cairo_pdf_surface_create(str(out).encode(),c.c_double(size.width),c.c_double(size.height)))
 ctx=ptr(cairo.cairo_create(surface))
 assert rsvg.rsvg_handle_render_cairo(h,ctx)
 cairo.cairo_show_page(ctx)
 cairo.cairo_destroy(ctx)
 cairo.cairo_surface_finish(surface)
 assert cairo.cairo_surface_status(surface)==0
 cairo.cairo_surface_destroy(surface)
 rsvg.g_object_unref(h)

if __name__=='__main__':
 import re
 Path('.vistas/cuaderno').mkdir(exist_ok=True,parents=True)
 html=Path('dist/index.html').read_text()
 names=['lamina']+re.findall(r'data-lab="(\w+)"',html)
 for name in names: convert(Path('.vistas')/(name+'.svg'))
 print(len(names),'láminas en PDF.')

