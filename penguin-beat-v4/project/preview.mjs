import {mount} from './src/parade.mjs'
const previewThird=new URLSearchParams(location.search).get('preview')==='3'
mount(document.querySelector('.parade'),previewThird)

