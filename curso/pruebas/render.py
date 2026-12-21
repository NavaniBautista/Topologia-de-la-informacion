"""Rasteriza un SVG local de las pruebas, sin servidor ni servicios externos."""
import ctypes as c
import sys
from pathlib import Path
lib=c.CDLL('librsvg-2.so.2')
def convert(file):
 data=Path(file).read_bytes()
 lib.rsvg_handle_new_from_data.restype=c.c_void_p
 handle=lib.rsvg_handle_new_from_data(data,len(data),None)
 if not handle: raise ValueError('SVG inválido '+file)
 cairo=c.CDLL('libcairo.so.2')
 class D(c.Structure):
  _fields_=[('width',c.c_int),('height',c.c_int),('ex',c.c_double),('em',c.c_double)]
 size=D()
 lib.rsvg_handle_get_dimensions(c.c_void_p(handle),c.byref(size))
 cairo.cairo_image_surface_create.restype=c.c_void_p
 cairo.cairo_create.restype=c.c_void_p
 surface=c.c_void_p(cairo.cairo_image_surface_create(0,size.width,size.height))
 ctx=c.c_void_p(cairo.cairo_create(surface))
 assert lib.rsvg_handle_render_cairo(c.c_void_p(handle),ctx)
 assert not cairo.cairo_surface_write_to_png(surface,str(Path(file).with_suffix('.png')).encode())
 cairo.cairo_destroy(ctx)
 cairo.cairo_surface_destroy(surface)
 lib.g_object_unref(c.c_void_p(handle))
for file in sys.argv[1:]:convert(file)
