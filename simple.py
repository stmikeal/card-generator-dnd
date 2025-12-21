import json

file = open("new.json", "r", encoding='utf-8')
j = json.loads(file.read())
file.close()
for card in j['cards']:
    if "level" in card.keys():
        if len(card['level']) < 2:
            card['level'] += ' уровень'
        if card['level'] == 'З уровень':
            card['level'] = 'Заговор'
         

file = open("new_new.json", "w", encoding='utf-8')
file.write(str(j))
file.close()
