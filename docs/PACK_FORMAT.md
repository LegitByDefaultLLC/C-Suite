# Pack format

A pack is a JSON text file that the app's **Import** tab reads. Packs contain information only: no program code. Version 1.

```
Format: {"format":"cipher-suite-pack","version":1,"name":"...","author":"...","created":"YYYY-MM-DD","notes":"...","items":[ ... ]}
Item types (every item has "type"):
- library: {"type":"library","year":number or null,"label":"text such as About 1550","name":"...","text":"one line","source":"where you found it"}
- famous: {"type":"famous","name":"...","date":"...","text":"the exact cipher text","source":"book, page or web address","status":"Solved or Unsolved or unclear","note":"doubts about the transcription"}
- link: {"type":"link","group":"...","title":"...","url":"https://...","note":"..."}   (https only)
- method (data only, no code): {"type":"method","kind":"substitution","name":"...","year":number or null,"label":"...","hint":"...","cipher":[26 different symbols for A to Z]}  or  {"type":"method","kind":"codebook","name":"...","year":...,"label":"...","hint":"...","pairs":[["plain word","CODE"],...]}
- recipe: {"type":"recipe","name":"...","steps":[{"method":"Caesar","key":"3"},...]}  (methods must already exist in the app)
- helper_knowledge: {"type":"helper_knowledge","keywords":["word",...up to 12],"answer":"text"}
- helper_rule: {"type":"helper_rule","name":"...","when":{"charset":"letters|digits|binary|morse|symbols","minLength":n,"maxLength":n,"icMin":x,"icMax":x,"distinctMin":n,"distinctMax":n,"contains":"text","startsWith":"text","endsWith":"text"},"say":"text","try":[{"method":"Vigenère","keys":["KEY"]}]}
- keywords: {"type":"keywords","words":["WORD",...]}
- story_questions: {"type":"story_questions","key":"date|title|what|why|mind|doubt","text":"question"}
- date: {"type":"date","method":"existing method name","year":number or null,"label":"text"}
- helper_settings: {"type":"helper_settings","settings":{"top":5,"detail":"Short|Normal|Detailed","showDates":true,"oldOnly":true,"maxKey":12,"useKw":true,"kw":"WORD,WORD","minLen":20,"useRules":true,"useKnow":true}}
```

## Limits

- At most 3000 items per pack and 8 MB per file.
- Text fields are limited in length (cipher text 20,000 characters; most other fields 300).
- Links must be https. Method names must not duplicate an existing method. A substitution alphabet needs 26 different symbols, none of them `/` (reserved for word breaks).
- Rules (`helper_rule`) use only the listed conditions. Unknown fields are rejected.

## Workflow

1. Import tab: **Download a blank pack template** or **Copy instructions for an AI**.
2. Give the instructions to an online AI. Check its facts and sources.
3. Save its answer as a `.json` file, open it under Import and press **Check**.
4. Tick the items to import. Installed packs can be downloaded again or removed.

See `packs/cipher-suite-pack-template.json` for one example of every item type.
