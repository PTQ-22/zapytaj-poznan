"""Ekstrakcja faktow z notatek modelem decyzyjnym PCSS (basal-omni), z cache i wznowieniem.
Uzycie: python3 -I ekstrakcja.py <csv> <out.jsonl> [limit_losowej_probki] [watki]"""
import csv,sys,json,time,os,random,threading
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from test_basal import ask,Q
Q2=dict(Q)
Q2["typ_notatki"]={"type":"choice","instructions":"Jakiego rodzaju jest to notatka?","criteria":{"PIERWSZY_KONTAKT":"przyjęcie lub wypis z SOR po zdarzeniu","KONTROLA":"wizyta kontrolna lub konsultacja po wcześniejszym urazie"}}
Q2["okolica"]={"type":"choice","instructions":"Która okolica ciała jest głównym urazem?","criteria":{"GLOWA":"głowa lub twarz","KONCZYNA_GORNA":"kończyna górna","KONCZYNA_DOLNA":"kończyna dolna","TULOW":"klatka piersiowa, brzuch, kręgosłup","WIELE":"wiele okolic","NIEUSTALONA":"nie podano"}}
Q2["rodzaj_urazu"]={"type":"choice","instructions":"Jaki jest najcięższy rozpoznany uraz?","criteria":{"OTARCIE":"otarcie naskórka lub powierzchowna rana","STLUCZENIE":"stłuczenie","SKRECENIE":"skręcenie lub zwichnięcie","ZLAMANIE":"złamanie","WSTRZASNIENIE":"wstrząśnienie mózgu lub uraz śródczaszkowy","INNY":"inny lub nieustalony"}}
def main():
    src,dst=sys.argv[1],sys.argv[2]; lim=int(sys.argv[3]) if len(sys.argv)>3 else 0; th=int(sys.argv[4]) if len(sys.argv)>4 else 8
    rows=list(csv.DictReader(open(src,encoding="utf-8-sig")))
    done=set()
    if os.path.exists(dst):
        for l in open(dst,encoding="utf-8"):
            try: done.add(json.loads(l)["k"])
            except Exception: pass
    if lim: random.seed(42); rows=random.sample(rows,lim)
    todo=[r for r in rows if r["id_przypadku"]+"|"+r["data_notatki"] not in done]
    lock=threading.Lock(); f=open(dst,"a",encoding="utf-8"); tok=[0,0,0]
    def work(r):
        for a in range(4):
            o=ask(r["tresc_notatki"],Q2)
            if "answers" in o: break
            time.sleep(1.5*(a+1))
        else:
            with lock: tok[2]+=1
            return
        rec={"k":r["id_przypadku"]+"|"+r["data_notatki"],"id":r["id_przypadku"],"dk":r["data_kontaktu"],"dn":r["data_notatki"],"nar":r["narodowosc"],
             "a":{q:(v.get("choice") if v["type"]=="choice" else round(v["noul"],4)) for q,v in o["answers"].items()},
             "c":{q:round(v.get("confidence",0),4) for q,v in o["answers"].items()},"tok":o["usage"]["input_tokens"],"ms":o["usage"]["latency_ms"]}
        with lock:
            f.write(json.dumps(rec,ensure_ascii=False)+"\n"); f.flush(); tok[0]+=rec["tok"]; tok[1]+=1
    t=time.time()
    with ThreadPoolExecutor(th) as ex: list(ex.map(work,todo))
    print(f"zrobione {tok[1]}, bledy {tok[2]}, pominiete(cache) {len(rows)-len(todo)}, tokeny {tok[0]}, czas {time.time()-t:.0f}s")
main()
