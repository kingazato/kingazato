# img.py <ad> <tohum,tohum> : SDXL-Lightning 8 adım, işlemcide bf16
import sys, time, torch, json, os
from diffusers import StableDiffusionXLPipeline, UNet2DConditionModel, EulerDiscreteScheduler, AutoencoderKL
from safetensors.torch import load_file
from transformers import CLIPTextModel, CLIPTextModelWithProjection, CLIPTokenizer
torch.set_num_threads(4); D=torch.bfloat16; S='w/sdxl'
P=json.load(open('prompts.json'))
t=time.time()
with torch.device('meta'): unet=UNet2DConditionModel.from_config(json.load(open(S+'/unet/config.json')))
sd=load_file('w/light8.safetensors'); unet.load_state_dict({k:v.to(D) for k,v in sd.items()},assign=True); del sd
vae=AutoencoderKL.from_pretrained('w/vaefix',torch_dtype=D)
te=CLIPTextModel.from_pretrained(S+'/text_encoder',variant='fp16',torch_dtype=D); te2=CLIPTextModelWithProjection.from_pretrained(S+'/text_encoder_2',variant='fp16',torch_dtype=D)
pipe=StableDiffusionXLPipeline(vae=vae,text_encoder=te,text_encoder_2=te2,tokenizer=CLIPTokenizer.from_pretrained(S+'/tokenizer'),tokenizer_2=CLIPTokenizer.from_pretrained(S+'/tokenizer_2'),unet=unet.eval(),scheduler=EulerDiscreteScheduler.from_pretrained(S+'/scheduler',timestep_spacing='trailing'))
pipe.set_progress_bar_config(disable=True); print('yüklendi',round(time.time()-t),flush=True); os.makedirs('img',exist_ok=True)
import transformers; transformers.logging.set_verbosity_error()
for a in sys.argv[1:]:
    n,seeds=a.split(':'); p=P[n]
    for s in seeds.split(','):
        t=time.time(); w,h=p.get('wh',[896,1152])
        im=pipe(p['p'],num_inference_steps=8,guidance_scale=0,width=w,height=h,generator=torch.Generator().manual_seed(int(s))).images[0]
        im.save(f'img/{n}-{s}.png'); print(n,s,round(time.time()-t),'sn',flush=True)
