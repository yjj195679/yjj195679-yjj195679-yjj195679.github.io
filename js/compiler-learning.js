(()=>{
'use strict';
const editor=document.getElementById('code');
const lessons=[
  {
    "title": "01 程序结构与输入输出",
    "group": "C++ 重要基础",
    "idea": "从 main 开始执行；#include 引入声明，std 是标准库命名空间，分号结束语句。cin >> 读取空白分隔的数据，cout << 输出。小题：读入一个整数，输出它的两倍；约定 |n|≤10⁹。",
    "code": "#include <iostream>\nusing namespace std;\nint main(){\n    long long n; cin >> n;\n    cout << 2*n << \"\\n\";\n    return 0;\n}\n",
    "input": "21",
    "output": "42",
    "cost": "时间 O(1)，空间 O(1)。",
    "pitfall": "C++ 区分大小写。题目未要求时不要输出“请输入”等提示。",
    "exercise": "输入 0 和负数；增加一行输出它的三倍。"
  },
  {
    "title": "02 类型、范围与类型转换",
    "group": "C++ 重要基础",
    "idea": "int 的范围依实现；常见机试环境为 32 位。long long 至少 64 位。小题：计算两个整数乘积，约定 |a|、|b|≤10⁹。把乘法操作数先转成 long long，避免在 int 中先溢出。",
    "code": "#include <iostream>\nusing namespace std;\nint main(){\n    int a,b; cin >> a >> b;\n    long long product=1LL*a*b;\n    cout << product << \"\\n\";\n}\n",
    "input": "1000000000 3",
    "output": "3000000000",
    "cost": "时间 O(1)，空间 O(1)。",
    "pitfall": "long long result=a*b 不能保证乘法不溢出；有符号整数溢出是未定义行为。浮点数也不是任意精度。",
    "exercise": "把 1LL 去掉，对比结果；思考乘积接近 long long 上限时如何检查。"
  },
  {
    "title": "03 整数除法、取余与小数输出",
    "group": "C++ 重要基础",
    "idea": "整数 / 向零截断，% 是余数；只要一个操作数是浮点数就做浮点除法。fixed 与 setprecision(2) 配合输出两位小数。小题：读入非负 a 与正整数 b（均≤10⁶），输出商、余数及比值。",
    "code": "#include <iostream>\n#include <iomanip>\nusing namespace std;\nint main(){\n    int a,b; cin >> a >> b;\n    cout << a/b << \" \" << a%b << \"\\n\";\n    cout << fixed << setprecision(2) << double(a)/b << \"\\n\";\n}\n",
    "input": "7 2",
    "output": "3 1\n3.50",
    "cost": "时间 O(1)，空间 O(1)。",
    "pitfall": "除数不能为 0；double(a/b) 转换的是已截断的商。setprecision 单独使用表示有效数字位数。",
    "exercise": "测试 a<b；把精度改为三位，观察 1/3。"
  },
  {
    "title": "04 条件、逻辑与短路求值",
    "group": "C++ 重要基础",
    "idea": "if / else 决定分支；&& 要求同时成立，|| 要求至少一个成立。&& 左侧为假时不求右侧，能保护后续访问或除法。小题：输入一个年份 y（1～9999），判断闰年。",
    "code": "#include <iostream>\nusing namespace std;\nint main(){\n    int y; cin >> y;\n    bool leap=(y%400==0)||(y%4==0 && y%100!=0);\n    cout << (leap?\"YES\":\"NO\") << \"\\n\";\n}\n",
    "input": "2000",
    "output": "YES",
    "cost": "时间 O(1)，空间 O(1)。",
    "pitfall": "比较用 ==，赋值用 =；不能把区间写成 1<=x<=10，应该写 1<=x && x<=10。",
    "exercise": "测试 1900、2024、2025，解释整百年份的特殊规则。"
  },
  {
    "title": "05 循环、break 与 continue",
    "group": "C++ 重要基础",
    "idea": "for 适合已知次数，while 适合按条件重复。continue 跳过当前轮余下语句，break 退出最近一层循环。小题：计算 1～n 中奇数的和，约定 0≤n≤10⁶。",
    "code": "#include <iostream>\nusing namespace std;\nint main(){\n    int n; cin >> n; long long sum=0;\n    for(int i=1;i<=n;++i){\n        if(i%2==0) continue;\n        sum+=i;\n    }\n    cout << sum << \"\\n\";\n}\n",
    "input": "7",
    "output": "16",
    "cost": "时间 O(n)，空间 O(1)。",
    "pitfall": "注意 i<n 与 i<=n 的区别；循环变量必须更新。累加变量先初始化。",
    "exercise": "改成求偶数和；再尝试用等差数列公式做到 O(1)。"
  },
  {
    "title": "06 数组、下标与二维遍历",
    "group": "C++ 重要基础",
    "idea": "数组从下标 0 开始；长度为 n 时合法下标为 0～n-1。二维数组 a[i][j] 先行后列。小题：读入一个 2×3 矩阵，输出两行的元素和，元素绝对值≤10⁶。",
    "code": "#include <iostream>\nusing namespace std;\nint main(){\n    int a[2][3]{};\n    for(int i=0;i<2;++i)\n        for(int j=0;j<3;++j) cin >> a[i][j];\n    for(int i=0;i<2;++i){\n        long long sum=0;\n        for(int j=0;j<3;++j) sum+=a[i][j];\n        cout << sum << \"\\n\";\n    }\n}\n",
    "input": "1 2 3\n4 5 6",
    "output": "6\n15",
    "cost": "时间 O(r×c)，本例固定空间 O(1)。",
    "pitfall": "访问 a[2][0] 已越界。C++17 标准不支持 int a[n] 这种运行期长度数组，动态大小用 vector。",
    "exercise": "输出列和；增加求主对角线和的方阵版本。"
  },
  {
    "title": "07 函数、值传递与引用",
    "group": "C++ 重要基础",
    "idea": "函数把可重复操作封装起来。值传递复制参数，修改副本不改变实参；int& 引用直接指向调用者的对象。const T& 常用于只读大对象，减少复制。小题：交换两个整数。",
    "code": "#include <iostream>\nusing namespace std;\nvoid exchangeValues(int& a,int& b){\n    int t=a; a=b; b=t;\n}\nint main(){\n    int a,b; cin >> a >> b;\n    exchangeValues(a,b);\n    cout << a << \" \" << b << \"\\n\";\n}\n",
    "input": "3 8",
    "output": "8 3",
    "cost": "时间 O(1)，空间 O(1)。",
    "pitfall": "引用参数必须绑定有效对象；返回局部变量的引用会悬空。函数应先声明或定义，再调用。",
    "exercise": "去掉参数的 & 并观察结果；再改用 std::swap。"
  },
  {
    "title": "08 递归、终止条件与调用栈",
    "group": "C++ 重要基础",
    "idea": "递归必须先定义规模更小的子问题，再给出终止条件。每次调用占用栈空间。小题：计算 n!，约定 0≤n≤20，结果可以放入 long long。",
    "code": "#include <iostream>\nusing namespace std;\nlong long factorial(int n){\n    if(n==0) return 1;\n    return n*factorial(n-1);\n}\nint main(){\n    int n; cin >> n;\n    cout << factorial(n) << \"\\n\";\n}\n",
    "input": "5",
    "output": "120",
    "cost": "时间 O(n)，递归栈 O(n)。",
    "pitfall": "0!=1；缺少终止条件会无限递归。20! 以内可表示不意味着任意 n 都安全。",
    "exercise": "写循环版；比较额外空间，测试 n=0。"
  },
  {
    "title": "09 指针、地址与 const",
    "group": "C++ 重要基础",
    "idea": "&x 取地址，*p 访问指向的对象。指针必须先指向有效对象再解引用；nullptr 表示不指向对象。const int* 限制经该指针修改值。小题：用指针把读入整数增加 1，约定 |x|≤10⁹。",
    "code": "#include <iostream>\nusing namespace std;\nint main(){\n    int x; cin >> x;\n    int* p=&x;\n    ++(*p);\n    const int* view=&x;\n    cout << *view << \"\\n\";\n}\n",
    "input": "9",
    "output": "10",
    "cost": "时间 O(1)，空间 O(1)。",
    "pitfall": "不要解引用空指针或未初始化指针；局部对象销毁后地址失效。机试优先用容器管理动态存储。",
    "exercise": "比较 const int* p 和 int* const p 各自限制了什么。"
  },
  {
    "title": "10 结构体、比较函数与 lambda",
    "group": "C++ 重要基础",
    "idea": "struct 把相关字段组合起来；lambda 可在排序处就地描述规则。小题：输入 n 名学生的名字和成绩（1≤n≤1000，名字不含空格），成绩降序、同分按姓名字典序输出。",
    "code": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nstruct Student { string name; int score; };\nint main(){\n    int n; cin >> n; vector<Student> a(n);\n    for(auto& s:a) cin >> s.name >> s.score;\n    sort(a.begin(),a.end(),[](const Student& x,const Student& y){\n        if(x.score!=y.score) return x.score>y.score;\n        return x.name<y.name;\n    });\n    for(const auto& s:a) cout << s.name << \" \" << s.score << \"\\n\";\n}\n",
    "input": "3\nLi 90\nAn 90\nWu 80",
    "output": "An 90\nLi 90\nWu 80",
    "cost": "时间 O(n log n×k)，k 为姓名比较长度上界；存储 O(n×k)。",
    "pitfall": "比较器不能写 >=，相同对象比较必须为假；auto& 修改原对象，auto 通常复制。",
    "exercise": "增加学号字段；同分改按学号升序。"
  },
  {
    "title": "11 输入输出与多组数据",
    "topic": "基础",
    "idea": "机试先看输入格式：固定组数、读到 EOF、结束标记是三种不同情况。本例读到 EOF，每组两个整数。",
    "code": "#include <iostream>\nusing namespace std;\nint main(){\n    long long a,b;\n    while(cin>>a>>b){\n        cout<<a+b<<\"\\n\";\n    }\n    return 0;\n}\n",
    "input": "10 20\n-3 8",
    "output": "30\n5",
    "cost": "时间 O(T)，额外空间 O(1)。",
    "pitfall": "不能写 while(!cin.eof())；先读取成功，再处理。整数求和可能溢出 int。",
    "exercise": "改成先读组数 T，再处理 T 组；比较两种循环的区别。",
    "group": "C++ 重要基础"
  },
  {
    "title": "12 字符串与整行读取",
    "topic": "基础",
    "idea": "getline 保留空格。逐字符检查，只统计英文字母，不把空格算入。",
    "code": "#include <iostream>\n#include <string>\nusing namespace std;\nint main(){\n    string s;\n    getline(cin,s);\n    int count=0;\n    for(char c:s){\n        if((c>='a'&&c<='z')||(c>='A'&&c<='Z')) ++count;\n    }\n    cout<<count<<\"\\n\";\n}\n",
    "input": "Hello 2027 World!",
    "output": "10",
    "cost": "时间 O(n)，字符串空间 O(n)。",
    "pitfall": "cin>>n 后接 getline 时，要先处理遗留换行。字符范围要写两个比较，不能写 a<=c<=z。",
    "exercise": "分别统计大写字母、小写字母、数字与空格。",
    "group": "C++ 重要基础"
  },
  {
    "title": "13 vector：动态数组与遍历",
    "group": "常用标准库",
    "idea": "<vector> 提供连续存储的动态数组。push_back 在末尾追加，size 返回元素数，empty 判断空，at 带下标检查。小题：读入 n 个整数后逆序输出，0≤n≤10⁵。",
    "code": "#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){\n    int n; cin >> n; vector<int> a;\n    a.reserve(n);\n    for(int i=0;i<n;++i){int x;cin>>x;a.push_back(x);}\n    for(int i=int(a.size())-1;i>=0;--i){\n        if(i!=int(a.size())-1) cout << \" \";\n        cout << a[i];\n    }\n    cout << \"\\n\";\n}\n",
    "input": "4\n1 3 5 7",
    "output": "7 5 3 1",
    "cost": "时间 O(n)，空间 O(n)；push_back 均摊 O(1)。",
    "pitfall": "reserve 只预留容量，不增加 size；resize 才改变元素数。扩容可能使指针、引用和迭代器失效。",
    "exercise": "分别用反向迭代器和 reverse 实现；测试 n=0。"
  },
  {
    "title": "14 string：查找、截取与转换",
    "group": "常用标准库",
    "idea": "<string> 的 size 是字节数；find 找子串，找不到返回 string::npos，substr(pos,len) 截取。stoi/stoll 把合适的文本转整数，to_string 反向转换。小题：输入 key=number（非空 key，值为合法 int），拆开输出。",
    "code": "#include <iostream>\n#include <string>\nusing namespace std;\nint main(){\n    string s; getline(cin,s);\n    size_t p=s.find('=');\n    if(p==string::npos){cout<<\"INVALID\\n\";return 0;}\n    string key=s.substr(0,p);\n    int value=stoi(s.substr(p+1));\n    cout << key << \" \" << value+1LL << \"\\n\";\n}\n",
    "input": "count=41",
    "output": "count 42",
    "cost": "时间 O(n)，空间 O(n)。",
    "pitfall": "npos 是无符号特殊值；stoi 可能抛异常。本例保证数值合法，真实题目若不保证，应检查消费长度和异常。",
    "exercise": "支持负数；再增加无等号、空值和超范围数值的校验。"
  },
  {
    "title": "15 pair 与 tuple：组合返回值",
    "group": "常用标准库",
    "idea": "<utility> 的 pair 存两个值，通过 first/second 访问；<tuple> 可存更多值。C++17 的结构化绑定 auto [a,b] 可拆包。小题：输入两个整数，按较小值、较大值输出。",
    "code": "#include <iostream>\n#include <utility>\n#include <tuple>\n#include <algorithm>\nusing namespace std;\nint main(){\n    int a,b; cin >> a >> b;\n    pair<int,int> bounds={min(a,b),max(a,b)};\n    auto [lo,hi]=bounds;\n    cout << lo << \" \" << hi << \"\\n\";\n}\n",
    "input": "9 2",
    "output": "2 9",
    "cost": "时间 O(1)，空间 O(1)。",
    "pitfall": "auto [a,b] 通常得到副本；需引用时写 auto& [a,b]。pair 比较默认先 first，后 second。",
    "exercise": "把最小值、最大值和总和放入 tuple，再用结构化绑定输出。"
  },
  {
    "title": "16 map 与 unordered_map：频次统计",
    "group": "常用标准库",
    "idea": "<map> 按键排序，单次查找插入 O(log k)；<unordered_map> 基于哈希，平均 O(1)，最坏 O(k)，遍历无序。小题：输入 n 个单词（0≤n≤10⁴），按字典序统计次数。",
    "code": "#include <iostream>\n#include <map>\n#include <string>\nusing namespace std;\nint main(){\n    int n;cin>>n;map<string,int> counts;\n    for(int i=0;i<n;++i){string word;cin>>word;++counts[word];}\n    for(const auto& [word,count]:counts) cout<<word<<\" \"<<count<<\"\\n\";\n}\n",
    "input": "5\napple pear apple banana pear",
    "output": "apple 2\nbanana 1\npear 2",
    "cost": "设最多 k 个不同词，单词最长 m：时间 O(n×m×log(k+1))，空间 O(k×m)。",
    "pitfall": "counts[key] 会在不存在时插入默认值；只检查存在性用 find，不要假设 unordered_map 输出有序。",
    "exercise": "改用 unordered_map 统计，再把键排序输出。"
  },
  {
    "title": "17 set：有序集合与查找",
    "group": "常用标准库",
    "idea": "<set> 保存不重复且有序的键，insert 插入，erase 删除，count/find 检查存在性。multiset 允许重复。小题：读 n 个整数，输出不同数字个数及它们的升序列表，0≤n≤10⁵。",
    "code": "#include <iostream>\n#include <set>\nusing namespace std;\nint main(){\n    int n;cin>>n;set<int> s;\n    for(int i=0;i<n;++i){int x;cin>>x;s.insert(x);}\n    cout<<s.size()<<\"\\n\";bool first=true;\n    for(int x:s){if(!first)cout<<\" \";first=false;cout<<x;}\n    cout<<\"\\n\";\n}\n",
    "input": "6\n3 1 3 2 1 4",
    "output": "4\n1 2 3 4",
    "cost": "时间 O(n log(n+1))，空间 O(n)。",
    "pitfall": "set 元素不能直接修改；multiset.erase(value) 会删除所有等于 value 的元素，删一个应传迭代器。",
    "exercise": "读入一个待查值，用 find 判断存在，再删除并输出集合。"
  },
  {
    "title": "18 queue 与 deque：先进先出",
    "group": "常用标准库",
    "idea": "<queue> 的 queue 使用 push、front、pop，遵循先进先出；<deque> 支持两端 push_front/push_back/pop_front/pop_back。小题：输入 n 个排队编号，依次出队输出，0≤n≤10⁵。",
    "code": "#include <iostream>\n#include <queue>\n#include <deque>\nusing namespace std;\nint main(){\n    int n;cin>>n;queue<int> q;\n    for(int i=0;i<n;++i){int x;cin>>x;q.push(x);}\n    bool first=true;\n    while(!q.empty()){if(!first)cout<<\" \";first=false;cout<<q.front();q.pop();}\n    cout<<\"\\n\";\n}\n",
    "input": "3\n8 2 5",
    "output": "8 2 5",
    "cost": "时间 O(n)，空间 O(n)。",
    "pitfall": "pop 只删除，不返回元素；front 之前先检查 empty。queue 没有下标访问。",
    "exercise": "改用 deque：偶数从队头插入，奇数从队尾插入，观察输出次序。"
  },
  {
    "title": "19 priority_queue：堆与最值",
    "group": "常用标准库",
    "idea": "<queue> 的 priority_queue 默认大根堆，top 取最大值；配上 vector 和 greater<int> 可变成小根堆。小题：输入 n 个整数，逐个取最小值输出，0≤n≤10⁵。",
    "code": "#include <iostream>\n#include <queue>\n#include <vector>\n#include <functional>\nusing namespace std;\nint main(){\n    int n;cin>>n;priority_queue<int,vector<int>,greater<int>> q;\n    for(int i=0;i<n;++i){int x;cin>>x;q.push(x);}\n    bool first=true;\n    while(!q.empty()){if(!first)cout<<\" \";first=false;cout<<q.top();q.pop();}\n    cout<<\"\\n\";\n}\n",
    "input": "5\n4 1 7 1 3",
    "output": "1 1 3 4 7",
    "cost": "总时间 O(n log(n+1))，空间 O(n)；top 为 O(1)。",
    "pitfall": "不能遍历或任意删除 priority_queue 内部元素；重复值会保留。大根堆和小根堆的方向要检查。",
    "exercise": "改成只输出第 k 小元素；检查 k 是否在 1～n。"
  },
  {
    "title": "20 algorithm：常用区间算法",
    "group": "常用标准库",
    "idea": "<algorithm> 的大多数算法使用 [begin,end) 半开区间。reverse 反转，count 计数，find 查找，min_element/max_element 返回迭代器。小题：读入 n 个整数与 x（1≤n≤10⁵），输出 x 出现次数和最大值。",
    "code": "#include <iostream>\n#include <algorithm>\n#include <vector>\nusing namespace std;\nint main(){\n    int n,x;cin>>n>>x;vector<int> a(n);\n    for(int& v:a)cin>>v;\n    cout<<count(a.begin(),a.end(),x)<<\" \"<<*max_element(a.begin(),a.end())<<\"\\n\";\n}\n",
    "input": "5 2\n2 1 2 8 2",
    "output": "3 8",
    "cost": "时间 O(n)，数组存储 O(n)，算法额外空间 O(1)。",
    "pitfall": "空区间的 max_element 返回 end，不能解引用；find 找不到也返回 end。",
    "exercise": "增加最小值和 x 第一次出现的下标，找不到时输出 -1。"
  },
  {
    "title": "21 lower_bound 与 upper_bound",
    "group": "常用标准库",
    "idea": "在有序区间中，lower_bound 返回第一个 >=x 的位置，upper_bound 返回第一个 >x 的位置。两者差值就是 x 的次数。小题：输入有序 n 个整数与 x（0≤n≤10⁵），输出 x 的次数。",
    "code": "#include <iostream>\n#include <algorithm>\n#include <vector>\nusing namespace std;\nint main(){\n    int n,x;cin>>n>>x;vector<int>a(n);for(int& v:a)cin>>v;\n    auto lo=lower_bound(a.begin(),a.end(),x);\n    auto hi=upper_bound(a.begin(),a.end(),x);\n    cout<<hi-lo<<\"\\n\";\n}\n",
    "input": "6 4\n1 2 4 4 4 9",
    "output": "3",
    "cost": "vector 上查询 O(log n)，存储 O(n)。",
    "pitfall": "前提是区间有序；返回 end 时不能解引用。set/map 应优先调用成员 lower_bound，避免通用算法的线性迭代器移动。",
    "exercise": "把数组改为无序输入，先排序；增加查询“有多少个数小于 x”。"
  },
  {
    "title": "22 numeric：求和、gcd 与前缀和",
    "group": "常用标准库",
    "idea": "<numeric> 的 accumulate 求和，初始值决定累加类型；gcd/lcm 从 C++17 提供。partial_sum 写出前缀和。小题：读 n 个整数（0≤n≤10⁵，|aᵢ|≤10⁹），输出总和。",
    "code": "#include <iostream>\n#include <numeric>\n#include <vector>\nusing namespace std;\nint main(){\n    int n;cin>>n;vector<int>a(n);for(int& x:a)cin>>x;\n    cout<<accumulate(a.begin(),a.end(),0LL)<<\"\\n\";\n}\n",
    "input": "4\n1000000000 1000000000 -1 2",
    "output": "2000000001",
    "cost": "时间 O(n)，数组存储 O(n)，累加额外空间 O(1)。",
    "pitfall": "初始值写 0 会以 int 累加，即使最终赋给 long long 也可能溢出；lcm 结果也要能被返回类型表示。",
    "exercise": "输出所有前缀和；再用 std::gcd 求两个非负整数的最大公约数。"
  },
  {
    "title": "23 sstream 与 cctype：分词与字符处理",
    "group": "常用标准库",
    "idea": "<sstream> 的 istringstream 可把一行文本当输入流，按空白分词。<cctype> 的 toupper/isdigit 处理字符类别。小题：输入一行英文单词（可有多个空格），输出单词个数与每个单词的大写形式。",
    "code": "#include <iostream>\n#include <sstream>\n#include <cctype>\n#include <string>\n#include <vector>\nusing namespace std;\nint main(){\n    string line;getline(cin,line);istringstream in(line);\n    vector<string> words;string word;\n    while(in>>word){for(char& c:word)c=static_cast<char>(toupper(static_cast<unsigned char>(c)));words.push_back(word);}\n    cout<<words.size()<<\"\\n\";\n    for(const auto& w:words)cout<<w<<\"\\n\";\n}\n",
    "input": "hello   cpp world",
    "output": "3\nHELLO\nCPP\nWORLD",
    "cost": "时间 O(n)，空间 O(n)。",
    "pitfall": "cctype 参数应为 EOF 或能表示为 unsigned char 的值，先转换可避免负 char 引起未定义行为；不用于中文大小写。",
    "exercise": "统计每个单词长度；测试空行、行首空格和制表符。"
  },
  {
    "title": "24 简单题：回文字符串",
    "group": "简单题与算法",
    "idea": "题目：输入一个不含空白的 ASCII 字符串（长度 1～10⁵），相同大小写才算相同字符，判断正读和反读是否一致。思路：左右双指针逐个比较，有一处不同即可停止。",
    "code": "#include <iostream>\n#include <string>\nusing namespace std;\nint main(){\n    string s;cin>>s;bool ok=true;\n    int l=0,r=int(s.size())-1;\n    while(l<r){if(s[l]!=s[r]){ok=false;break;}++l;--r;}\n    cout<<(ok?\"YES\":\"NO\")<<\"\\n\";\n}\n",
    "input": "level",
    "output": "YES",
    "cost": "时间 O(n)，输入存储 O(n)，额外空间 O(1)。",
    "pitfall": "字符串下标不可越界；本例按字节处理 ASCII，不能直接用于 UTF-8 中文回文。",
    "exercise": "测试 a、ab、abba；扩展为忽略英文字母大小写。"
  },
  {
    "title": "25 简单题：前缀和区间查询",
    "group": "简单题与算法",
    "idea": "题目：输入 n、q，再输入 n 个整数和 q 对 l、r。下标从 1 开始，保证 1≤l≤r≤n≤10⁵，q≤10⁵、|aᵢ|≤10⁹。输出每个闭区间的和。令 prefix[i] 为前 i 项和，则答案是 prefix[r]-prefix[l-1]。",
    "code": "#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){\n    int n,q;cin>>n>>q;vector<long long>prefix(n+1,0);\n    for(int i=1;i<=n;++i){long long x;cin>>x;prefix[i]=prefix[i-1]+x;}\n    while(q--){int l,r;cin>>l>>r;cout<<prefix[r]-prefix[l-1]<<\"\\n\";}\n}\n",
    "input": "5 3\n1 2 3 4 5\n1 3\n2 5\n5 5",
    "output": "6\n14\n5",
    "cost": "预处理 O(n)，每次查询 O(1)，总计 O(n+q)，空间 O(n)。",
    "pitfall": "prefix[0]=0 简化左端点为 1 的情况；prefix 用 long long。不要把闭区间公式与半开区间混淆。",
    "exercise": "测试负数；改写为下标从 0 开始的接口。"
  },
  {
    "title": "26 简单题：试除法判断素数",
    "group": "简单题与算法",
    "idea": "题目：输入一个整数 n（0≤n≤10⁹），判断是否为素数。n<2 不是素数；如果 n 合数，则一定有一个不大于 √n 的因子。",
    "code": "#include <iostream>\nusing namespace std;\nint main(){\n    long long n;cin>>n;bool prime=n>=2;\n    for(long long d=2;prime && d<=n/d;++d)\n        if(n%d==0)prime=false;\n    cout<<(prime?\"YES\":\"NO\")<<\"\\n\";\n}\n",
    "input": "97",
    "output": "YES",
    "cost": "时间 O(√n)，空间 O(1)。",
    "pitfall": "用 d<=n/d 避免 d*d 潜在溢出；判断素数必须排除 0 和 1。",
    "exercise": "测试 0、1、2、49；批量判断大量小整数时再学习筛法。"
  },
  {
    "title": "27 排序与去重",
    "topic": "数组 / STL",
    "idea": "sort 后相同元素相邻；unique 把保留元素移到前面，erase 才真正缩短容器。",
    "code": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){\n    int n;cin>>n;\n    vector<int>a(n);\n    for(int &x:a)cin>>x;\n    sort(a.begin(),a.end());\n    a.erase(unique(a.begin(),a.end()),a.end());\n    for(int i=0;i<(int)a.size();++i){\n        if(i)cout<<\" \";\n        cout<<a[i];\n    }\n    cout<<\"\\n\";\n}\n",
    "input": "7\n4 2 4 1 2 8 1",
    "output": "1 2 4 8",
    "cost": "排序 O(n log n)；去重 O(n)。",
    "pitfall": "unique 不负责排序；去重前必须先满足相同值相邻。",
    "exercise": "按降序输出不同数字；再尝试输出每个数字出现的次数。",
    "group": "简单题与算法"
  },
  {
    "title": "28 二分查找的边界",
    "topic": "查找",
    "idea": "维护半开区间 [l,r)，寻找第一个大于等于 x 的位置。区间外保持已排除，循环结束时 l==r。",
    "code": "#include <iostream>\n#include <vector>\nusing namespace std;\nint main(){\n    int n,x;cin>>n>>x;\n    vector<int>a(n);for(int &v:a)cin>>v;\n    int l=0,r=n;\n    while(l<r){\n        int m=l+(r-l)/2;\n        if(a[m]<x)l=m+1;else r=m;\n    }\n    if(l<n&&a[l]==x)cout<<l<<\"\\n\";\n    else cout<<-1<<\"\\n\";\n}\n",
    "input": "6 4\n1 2 4 4 7 9",
    "output": "2",
    "cost": "查找 O(log n)；本例数组存储 O(n)。",
    "pitfall": "前提是数组有序；访问 a[l] 前先检查 l<n。本例返回从 0 开始的下标。",
    "exercise": "改成寻找最后一个等于 x 的位置，测试空数组与不存在的目标。",
    "group": "简单题与算法"
  },
  {
    "title": "29 欧几里得算法",
    "topic": "数论",
    "idea": "gcd(a,b)=gcd(b,a%b)，余数不断缩小。当 b=0 时，a 是最大公约数。",
    "code": "#include <iostream>\nusing namespace std;\nlong long gcd(long long a,long long b){\n    while(b){\n        long long t=a%b;\n        a=b;b=t;\n    }\n    return a;\n}\nint main(){\n    long long a,b;cin>>a>>b;\n    cout<<gcd(a,b)<<\"\\n\";\n}\n",
    "input": "48 18",
    "output": "6",
    "cost": "时间 O(log min(a,b))，空间 O(1)。",
    "pitfall": "本例约定输入为非负整数且不同时为 0。求最小公倍数时先除后乘，仍须检查乘法溢出。",
    "exercise": "增加最小公倍数输出，专门处理含 0 的输入。",
    "group": "简单题与算法"
  },
  {
    "title": "30 栈与括号匹配",
    "topic": "数据结构",
    "idea": "遇到左括号入栈；遇到右括号，必须与最近未匹配的左括号配对。最后栈必须为空。",
    "code": "#include <iostream>\n#include <stack>\n#include <string>\nusing namespace std;\nint main(){\n    string s;cin>>s;stack<char>st;\n    bool ok=true;\n    for(char c:s){\n        if(c=='('||c=='[')st.push(c);\n        else if(c==')'||c==']'){\n            if(st.empty()||(c==')'&&st.top()!='(')||(c==']'&&st.top()!='[')){ok=false;break;}\n            st.pop();\n        }\n    }\n    cout<<(ok&&st.empty()?\"YES\":\"NO\")<<\"\\n\";\n}\n",
    "input": "([]())",
    "output": "YES",
    "cost": "时间 O(n)，最坏栈空间 O(n)。",
    "pitfall": "调用 top 或 pop 前先检查 empty；仅统计左右括号数量不能判断嵌套是否正确。",
    "exercise": "增加花括号支持；测试 ([)]、(()、)(。",
    "group": "简单题与算法"
  },
  {
    "title": "31 BFS 与最短路",
    "topic": "图论",
    "idea": "无权图从起点按层扩展。第一次入队时确定距离，保证每个结点只入队一次。",
    "code": "#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main(){\n    int n,m;cin>>n>>m;vector<vector<int>>g(n);\n    for(int i=0;i<m;++i){int u,v;cin>>u>>v;g[u].push_back(v);g[v].push_back(u);}\n    vector<int>d(n,-1);queue<int>q;d[0]=0;q.push(0);\n    while(!q.empty()){\n        int u=q.front();q.pop();\n        for(int v:g[u])if(d[v]==-1){d[v]=d[u]+1;q.push(v);}\n    }\n    cout<<d[n-1]<<\"\\n\";\n}\n",
    "input": "5 4\n0 1\n1 2\n0 3\n3 4",
    "output": "2",
    "cost": "时间 O(n+m)，空间 O(n+m)。",
    "pitfall": "本例约定 n>=1、顶点编号 0 到 n-1；不可达输出 -1。加权图不能直接套此算法。",
    "exercise": "增加前驱数组，恢复一条最短路径。",
    "group": "简单题与算法"
  },
  {
    "title": "32 动态规划：最少硬币",
    "topic": "动态规划",
    "idea": "dp[s] 表示组成金额 s 的最少硬币数。枚举最后一枚硬币，从更小金额转移。",
    "code": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){\n    int n,target;cin>>n>>target;vector<int>coins(n);for(int &c:coins)cin>>c;\n    const int INF=1000000000;vector<int>dp(target+1,INF);dp[0]=0;\n    for(int s=1;s<=target;++s){\n        for(int c:coins)if(c>0&&c<=s&&dp[s-c]!=INF)dp[s]=min(dp[s],dp[s-c]+1);\n    }\n    cout<<(dp[target]==INF?-1:dp[target])<<\"\\n\";\n}\n",
    "input": "3 11\n1 5 7",
    "output": "3",
    "cost": "时间 O(n×target)，空间 O(target)。",
    "pitfall": "本例每种硬币可无限使用，target 非负。不能默认贪心正确，例如面额 1、5、7 凑 11。",
    "exercise": "改为输出具体方案；思考每枚硬币只能用一次时状态如何改变。",
    "group": "简单题与算法"
  }
];
const bar=document.querySelector('.toolbar');const open=document.createElement('button');open.textContent='机试教程';open.id='open-tutorial';bar.append(open);
const dialog=document.createElement('dialog');dialog.className='tutorial-dialog';dialog.innerHTML='<div class="dialog-head"><h2>机试教程与实例</h2><button type="button" aria-label="关闭教程">×</button></div><p>从 C++ 基础到标准库，再到简单机试题。建议按目录顺序学习：读讲解 → 看示例 → 载入运行 → 修改练习。所有示例使用 C++17。</p><label class="tutorial-search">查找课程 <input type="search" placeholder="输入关键词，如 vector、引用、排序" aria-label="查找教程"></label><p class="tutorial-count" aria-live="polite"></p><div class="tutorial-layout"><nav aria-label="教程目录"></nav><article></article></div>';
document.body.append(dialog);dialog.querySelector('.dialog-head button').onclick=()=>dialog.close();open.onclick=()=>dialog.showModal();
function show(i){const l=lessons[i],article=dialog.querySelector('article');article.replaceChildren();for(const [tag,text] of [['h3',l.title],['p',l.idea],['h4','参考代码'],['pre',l.code],['h4','输入'],['pre',l.input],['h4','预期输出'],['pre',l.output],['h4','复杂度'],['p',l.cost],['h4','易错点'],['p',l.pitfall],['h4','动手练习'],['p',l.exercise]]){const el=document.createElement(tag);el.textContent=text;article.append(el);}const btn=document.createElement('button');btn.className='primary';btn.textContent='载入代码和输入，开始练习';btn.onclick=()=>{document.dispatchEvent(new CustomEvent('tpm:load-example',{detail:l}));dialog.close();};article.prepend(btn);dialog.querySelectorAll('nav button').forEach(b=>{const active=Number(b.dataset.lesson)===i;b.classList.toggle('active',active);b.setAttribute('aria-current',active?'page':'false');});article.scrollTop=0;}
function renderDirectory(query=''){
 const nav=dialog.querySelector('nav');nav.replaceChildren();let count=0;
 for(const group of ['C++ 重要基础','常用标准库','简单题与算法']){
  const matches=lessons.map((lesson,index)=>({lesson,index})).filter(({lesson})=>lesson.group===group && [lesson.title,lesson.idea,lesson.pitfall,lesson.exercise].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  if(!matches.length)continue;
  const heading=document.createElement('h4');heading.textContent=group;nav.append(heading);
  matches.forEach(({lesson,index})=>{const b=document.createElement('button');b.textContent=lesson.title;b.dataset.lesson=index;b.onclick=()=>show(index);nav.append(b);count++;});
 }
 dialog.querySelector('.tutorial-count').textContent=`共 ${lessons.length} 课 · 当前显示 ${count} 课；每课均含讲解、可运行示例、输入输出、复杂度、易错点和练习。`;
 if(!count){const p=document.createElement('p');p.textContent='没有找到课程，请换一个关键词。';nav.append(p);}
}
dialog.querySelector('[type="search"]').addEventListener('input',e=>renderDirectory(e.target.value));
renderDirectory();show(0);
// 本地补全：词法前缀、常用标准库成员与代码模板，不需要服务器或 AI。
const choices={for:'for (int i = 0; i < n; ++i) {\n    \n}',while:'while (condition) {\n    \n}',if:'if (condition) {\n    \n}',main:'int main() {\n    \n    return 0;\n}',cout:'cout << value << "\\n";',cin:'cin >> value;',printf:'printf("%d\\n", value);',scanf:'scanf("%d", &value);',vector:'vector<int> values;',push_back:'push_back(value)',size:'size()',begin:'begin()',end:'end()',sort:'sort(values.begin(), values.end());'};
const words='int long double float char bool string const auto return void struct class public private using namespace std include iostream algorithm vector queue stack map set unordered_map lower_bound upper_bound getline reverse unique find min max swap true false nullptr break continue else switch case default'.split(' ');
const box=document.createElement('div');box.className='completion-box';box.hidden=true;document.querySelector('.editor-frame').append(box);let options=[],prefix='',at=0,selected=0;
function close(){box.hidden=true;}
function accept(){const item=options[selected];if(!item||editor.readOnly)return;editor.setRangeText(choices[item]||item,at,editor.selectionStart,'end');editor.dispatchEvent(new Event('input',{bubbles:true}));editor.focus();close();}
function suggest(force=false){if(editor.readOnly)return close();const before=editor.value.slice(0,editor.selectionStart);if(/(?:\/\/[^\n]*|"[^"\n]*)$/.test(before)&&!force)return close();prefix=before.match(/[A-Za-z_]\w*$/)?.[0]||'';at=editor.selectionStart-prefix.length;if(prefix.length<2&&!force)return close();const declared=[...editor.value.matchAll(/\b(?:int|long|double|float|char|bool|string|auto)\s+([A-Za-z_]\w*)/g)].map(m=>m[1]);options=[...new Set([...Object.keys(choices),...declared,...words])].filter(w=>w.startsWith(prefix)&&w!==prefix).slice(0,7);if(!options.length)return close();selected=0;paint();}
function paint(){box.replaceChildren();options.forEach((w,i)=>{const b=document.createElement('button');b.textContent=w+(choices[w]?'  · 模板':'');b.classList.toggle('active',i===selected);b.onpointerdown=e=>{e.preventDefault();selected=i;accept();};box.append(b);});box.hidden=false;}
editor.addEventListener('input',()=>suggest());editor.addEventListener('keydown',e=>{if(e.isComposing)return;if((e.ctrlKey||e.metaKey)&&e.code==='Space'){e.preventDefault();e.stopImmediatePropagation();suggest(true);return;}if(box.hidden)return;if(e.key==='Escape'){close();e.preventDefault();e.stopImmediatePropagation();}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopImmediatePropagation();selected=(selected+(e.key==='ArrowDown'?1:options.length-1))%options.length;paint();}if(e.key==='Tab'||e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();accept();}},true);editor.addEventListener('blur',()=>setTimeout(close,150));
const complete=document.createElement('button');complete.textContent='代码补全';complete.title='Ctrl+Space；也可输入两个字母触发';complete.onclick=()=>{editor.focus();suggest(true);};bar.append(complete);
})();
