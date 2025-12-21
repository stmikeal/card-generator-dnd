import requests
from bs4 import BeautifulSoup as bs
import pandas as pd
import json

alphabet = {"а","б","в","г","д","е","ё","ж","з","и","й","к","л","м","н","о",
            "п","р","с","т","у","ф","х","ц","ч","ш","щ","ъ","ы","ь","э","ю","я"}
nums = {"1","2","3","4","5","6","7","8","9"}
translate = {
    'Время накладывания:' : 'time',
    'Дистанция:' : 'range',
    'Компоненты:' : 'components',
    'Длительность:' : 'duration',
    'Архетипы:' : 'class'
    }

def prepare_class(s):
    if s[-3:] == 'TCE':
        s = s[:-3]
    return s.title()

def parse_page(soup):
    spell = dict()

    card = soup.find('div', class_='card-wrapper')

    name = None
    try:
        name = card.find('h2', class_='card-title').find('span').text
    except:
        print(card.find('h2', class_='card-title'))
        return None
    name = filter(lambda x: x.lower()[0] in alphabet, name.split())
    name = " ".join(name)
    

    prop_list = card.find('ul', class_='params card__article-body')
    params =  prop_list.find_all('li')
    
    level = prop_list.find('li', class_='size-type-alignment')
    
    desc = prop_list.find('li', class_='subsection desc').find('div').find_all('p')
    spell['text'] = ""
    for d in desc:
        highlevel = d.find('strong')
        if (highlevel) and highlevel.text.startswith("На больших"):
            spell['highlevel'] = d.text[20:]
        else:
            spell['text'] += d.text
    
    for param in params:
        if param != level and param != desc:
            title = param.find('strong')
            if title:
                title = title.text
            if (title == 'Классы:'):
                spell['classes'] = list(map(prepare_class, param.text.split(': ')[-1].split(', ')))
            
            if title in translate:
                spell[translate[title]] = param.text.split(': ')[-1]


    spell['name'] = name
    if (level.text[0] in nums):
        spell['level'] = level.text[0]
    else:
        spell['level'] = "0"
    spell['type'] = level.text.split(', ')[1]
    return spell
    

f = open('spells.html', 'r', encoding='utf-8')
dom = bs(f.read(), "html.parser")
f.close()
raw_links = dom.find_all('a', class_='cards_list__item-wrapper')
spell_list = []
class_set = set()
for raw_link in raw_links:
    spell = None
    while(not spell):
        link = raw_link['href']
        page = requests.get(link)
        spell = parse_page(bs(page.text, "html.parser"))
    
    spell_list.append(spell)
    print(spell['name'])

classes_spell_list = dict()

for spell in spell_list:
    if ('classes' in spell.keys()):
        for classes in spell['classes']:
            if classes in classes_spell_list.keys():
                classes_spell_list[classes].append(spell['name'])
            else:
                classes_spell_list[classes] = [spell['name']]

new_list = {"cards" : spell_list, "classesCard": classes_spell_list}

file = open("new.json", "w", encoding='utf-8')
file.write(json.dumps(new_list, ensure_ascii=False))
file.close()

    
    


