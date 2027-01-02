import xlrd,json,re,unicodedata,sys
B=__import__('os').path.abspath(__file__).rsplit('/tools/',1)[0]+'/docs/database/'
hr=lambda t:re.sub('[إأآٱ]','ا',''.join(c for c in unicodedata.normalize('NFC',t) if not unicodedata.combining(c) and c!='ـ')).replace('ى','ي').strip()
s=xlrd.open_workbook('/tmp/kerja/kelly/ar_m3.xls').sheet_by_index(0)
if __name__=='__main__':
    for i in range(0,12):print(s.row_values(i)[:10])
    print(s.nrows,s.ncols)
    from collections import Counter
    for c in range(min(s.ncols,10)):print(c,Counter(str(s.cell_value(i,c)) for i in range(1,s.nrows)).most_common(8))
