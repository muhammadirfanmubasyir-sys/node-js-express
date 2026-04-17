npm install express

npm install cors

TO TEST HTML CLIENT (static text dynamic update) : http://127.0.0.1:5500/node-js-express/
===================
First, Install Extension: Live Server (Ritwick Dey)

Open "index.html", Right Click, "Open With Live Server"
Open "contact.html", Right Click, "Open With Live Server"

JMETER OPTION :  jmeter -n -t plan/node-js-express-load-test.jmx -l logs/all-results.jtl -e -o all-report
=============
-n
This specifies JMeter is to run in cli mode
-t
[name of JMX file that contains the Test Plan].
-l
[name of JTL file to log sample results to].
-j
[name of JMeter run log file].
-r
Run the test in the servers specified by the JMeter property "remote_hosts"
-R
[list of remote servers] Run the test in the specified remote servers
-g
[path to CSV file] generate report dashboard only
-e
generate report dashboard after load test
-o
output folder where to generate the report dashboard after load test. Folder must not exist or be empty