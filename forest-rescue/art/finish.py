flush()
log('render',len(sc.objects))
if 'save' in args: bpy.ops.wm.save_as_mainfile(filepath=root+'/art/woodland-'+str(index+1)+'.blend',compress=True)
bpy.ops.render.render(write_still=True)
sc.render.image_settings.media_type='IMAGE'
sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_depth='8'
bpy.data.images['Render Result'].save_render(out+'.png',scene=sc)
log('saved')
