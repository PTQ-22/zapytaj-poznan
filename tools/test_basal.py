"""Test modelu decyzyjnego PCSS (basal-omni) na kilku notatkach. Uzycie: python3 -I test_basal.py <csv> [n]"""
import csv,sys,json,time,urllib.request,urllib.error,os,random
cfg=json.load(open(os.path.expanduser("~/.config/opencode/opencode.json")))
P=cfg["provider"]["pcss-llm"]["options"]; KEY,BASE=P["apiKey"],P["baseURL"]
Q={
 "pojazd":{"type":"choice","instructions":"Jakim pojazdem poruszał się pacjent lub jaki pojazd go potrącił?","criteria":{"ROWER":"rower","HULAJNOGA":"hulajnoga"}},
 "naped":{"type":"choice","instructions":"Jaki napęd miał ten pojazd według notatki?","criteria":{"ELEKTRYCZNY":"napisano wprost, że elektryczny","TRADYCYJNY":"napisano wprost, że bez napędu elektrycznego","NIEUSTALONY":"notatka nie podaje napędu"}},
 "rola":{"type":"choice","instructions":"Kim był pacjent w zdarzeniu?","criteria":{"KIERUJACY":"kierował rowerem lub hulajnogą","PASAZER":"był pasażerem","PIESZY":"był pieszym","NIEUSTALONA":"nie podano"}},
 "mechanizm":{"type":"choice","instructions":"Jaki był mechanizm zdarzenia?","criteria":{"UPADEK":"samodzielny upadek, przewrócenie","POTRACENIE":"potrącenie przez pojazd lub potrącenie pieszego","ZDERZENIE":"zderzenie z pojazdem lub przeszkodą","NIEUSTALONY":"nie podano"}},
 "kask":{"type":"choice","instructions":"Czy pacjent miał kask w chwili zdarzenia?","criteria":{"TAK":"miał kask","NIE":"nie miał kasku","BRAK_DANYCH":"nie udokumentowano"}},
 "alkohol":{"type":"choice","instructions":"Czy pacjent był pod wpływem alkoholu?","criteria":{"TAK":"stwierdzono alkohol lub nietrzeźwość","NIE":"trzeźwy, neguje, badanie ujemne","BRAK_DANYCH":"nie udokumentowano"}},
 "uraz_glowy":{"type":"noul","instructions":"Pacjent doznał urazu głowy lub twarzy."},
 "hospitalizacja":{"type":"noul","instructions":"Pacjent został przyjęty do szpitala na oddział (hospitalizowany)."},
 "przyczyna":{"type":"choice","instructions":"Czy notatka wskazuje przyczynę związaną z drogą lub otoczeniem?","criteria":{"MOKRA_NAWIERZCHNIA":"mokra lub śliska nawierzchnia","TORY":"torowisko lub szyna tramwajowa","NIEROWNOSC":"dziura, uskok, szczelina, krawężnik, studzienka","ROBOTY":"roboty drogowe","INNA":"inna przyczyna zewnętrzna","BRAK":"notatka nie wskazuje takiej przyczyny"}},
}
def ask(state,q=Q):
    body=json.dumps({"model":"basal-omni-1.0-ultra-FP8","state":state,"questions":q}).encode()
    req=urllib.request.Request(BASE+"/systemone",data=body,headers={"Authorization":"Bearer "+KEY,"Content-Type":"application/json"})
    try: return json.load(urllib.request.urlopen(req,timeout=90))
    except urllib.error.HTTPError as e: return {"HTTP":e.code,"body":e.read().decode()[:500]}
if __name__=="__main__":
    rows=list(csv.DictReader(open(sys.argv[1],encoding="utf-8-sig")))
    ids=sys.argv[2:] or ["SYN-0001903","SYN-0001706","SYN-0002950"]
    for r in [r for r in rows if r["id_przypadku"] in ids][:len(ids)]:
        t=time.time(); out=ask(r["tresc_notatki"]); dt=time.time()-t
        print("\n",r["id_przypadku"],f"{dt:.2f}s |",r["tresc_notatki"][:200]); print(json.dumps(out,ensure_ascii=False)[:2500])
